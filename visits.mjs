export function installVisits(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS visits (
      appointment_id INTEGER PRIMARY KEY REFERENCES appointments(id),
      patient_id INTEGER NOT NULL REFERENCES patients(id),
      checked_in_at TEXT NOT NULL DEFAULT (datetime('now')),
      diagnosis TEXT,
      care_plan TEXT,
      completed_at TEXT,
      fee INTEGER CHECK(fee BETWEEN 0 AND 1000000000),
      paid_at TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_visits_patient ON visits(patient_id);
  `);
}

const clean = value => typeof value === 'string' ? value.trim() : '';
// The appointment ID is persisted in SQLite and can belong to only one visit.
const withVisitCode = row => ({ ...row, visit_code: `K-${String(row.appointment_id).padStart(6, '0')}` });

export async function handleVisits(db, req, pathname, readBody, send) {
  if (req.method === 'GET' && pathname === '/api/visits') {
    const rows = db.prepare(`
      SELECT v.*, p.name AS patient_name, a.visit_date, a.time_slot, a.branch,
             d.name AS department, doc.name AS doctor
      FROM visits v
      JOIN patients p ON p.id=v.patient_id
      JOIN appointments a ON a.id=v.appointment_id
      LEFT JOIN departments d ON d.id=a.department_id
      LEFT JOIN doctors doc ON doc.id=a.doctor_id
      ORDER BY v.checked_in_at DESC, v.appointment_id DESC
    `).all();
    send(200, rows.map(withVisitCode));
    return true;
  }

  const match = pathname.match(/^\/api\/visits\/(\d+)\/(check-in|complete|pay)$/);
  if (!match || req.method !== 'POST') return false;

  const id = Number(match[1]);
  const action = match[2];
  const body = action === 'pay' ? {} : await readBody(req);
  const fail = (status, error) => { send(status, { error }); return true; };
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return fail(400, 'Dữ liệu lượt khám không hợp lệ.');
  }
  const appointment = db.prepare('SELECT * FROM appointments WHERE id=?').get(id);
  if (!appointment) return fail(404, 'Không tìm thấy lịch hẹn.');
  const visit = db.prepare('SELECT * FROM visits WHERE appointment_id=?').get(id);

  if (action === 'check-in') {
    if (visit || appointment.status !== 'Đã xác nhận') {
      return fail(409, 'Chỉ tiếp nhận lịch đã xác nhận và chưa tiếp nhận.');
    }
    const patientId = appointment.patient_id ?? Number(body.patient_id);
    if (!Number.isSafeInteger(patientId) || !db.prepare('SELECT 1 FROM patients WHERE id=?').get(patientId)) {
      return fail(400, 'Hãy chọn hồ sơ bệnh nhân trước khi tiếp nhận.');
    }
    db.exec('BEGIN IMMEDIATE');
    try {
      db.prepare('UPDATE appointments SET patient_id=? WHERE id=?').run(patientId, id);
      db.prepare('INSERT INTO visits(appointment_id,patient_id) VALUES(?,?)').run(id, patientId);
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
    send(201, withVisitCode({ ok: true, appointment_id: id }));
    return true;
  }

  if (!visit) return fail(404, 'Lịch hẹn chưa được tiếp nhận.');
  if (action === 'complete') {
    if (visit.completed_at) return fail(409, 'Lượt khám đã hoàn tất.');
    const diagnosis = clean(body.diagnosis);
    const carePlan = clean(body.care_plan);
    const fee = body.fee;
    if (!diagnosis || diagnosis.length > 500 || !carePlan || carePlan.length > 2000 ||
        !Number.isInteger(fee) || fee < 0 || fee > 1000000000) {
      return fail(400, 'Kiểm tra chẩn đoán, hướng xử trí và phí khám.');
    }
    db.exec('BEGIN IMMEDIATE');
    try {
      db.prepare(`
        UPDATE visits SET diagnosis=?, care_plan=?, fee=?, completed_at=datetime('now')
        WHERE appointment_id=?
      `).run(diagnosis, carePlan, fee, id);
      db.prepare("UPDATE appointments SET status='Đã khám' WHERE id=?").run(id);
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  } else {
    if (!visit.completed_at || visit.paid_at) {
      return fail(409, 'Chỉ ghi nhận thu phí cho lượt khám đã hoàn tất và chưa thanh toán.');
    }
    db.prepare("UPDATE visits SET paid_at=datetime('now') WHERE appointment_id=?").run(id);
  }
  send(200, { ok: true });
  return true;
}
