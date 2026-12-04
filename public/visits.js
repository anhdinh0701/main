let visitRows = [];
const latestVisitCodes = new Map();
let visitAction;
const formatFee = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });

const visitButton = (id, action, label) =>
  `<button class="table-action" data-visit-id="${id}" data-visit-action="${action}">${label}</button>`;
const visitEmpty = (cols, message) => `<tr><td colspan="${cols}" class="empty-state">${message}</td></tr>`;
const visitDate = row => `${escapeHTML(viDate(row.visit_date))} · ${escapeHTML(row.time_slot)}`;

function renderVisits() {
  const waiting = state.appointments.filter(row => row.status === 'Đã xác nhận' && !row.checked_in);
  $('visitReception').innerHTML = waiting.map(row => `
    <tr><td>${visitDate(row)}</td><td>${escapeHTML(row.patient_name)}</td>
    <td>${escapeHTML(row.doctor || '—')}<br>${escapeHTML(row.branch)}</td>
    <td>${visitButton(row.id, 'check-in', 'Tiếp nhận')}</td></tr>
  `).join('') || visitEmpty(4, 'Chưa có lịch hẹn chờ tiếp nhận.');

  const query = $('visitSearch').value.trim().toLocaleLowerCase('vi');
  const rows = visitRows.filter(row => `${row.visit_code} ${row.patient_id} ${row.patient_name}`.toLocaleLowerCase('vi').includes(query));
  $('visitHistory').innerHTML = rows.map(row => `
    <tr><td><span class="patient-id">${escapeHTML(row.visit_code)}</span></td>
    <td>${escapeHTML(row.patient_name)} · #${row.patient_id}</td>
    <td>${visitDate(row)}<br>${escapeHTML(row.doctor || '—')}</td>
    <td>${escapeHTML(row.diagnosis || '—')}${row.care_plan ? `<br>${escapeHTML(row.care_plan)}` : ''}</td>
    <td>${row.fee === null ? '—' : formatFee.format(row.fee)}</td>
    <td>${row.paid_at ? 'Đã thu phí' : row.completed_at ? 'Chờ thu phí' : 'Đã tiếp nhận'}</td>
    <td>${row.paid_at ? '—' : row.completed_at
      ? visitButton(row.appointment_id, 'pay', 'Ghi nhận thu phí')
      : visitButton(row.appointment_id, 'complete', 'Ghi kết quả')}</td></tr>
  `).join('') || visitEmpty(7, 'Không có lượt khám phù hợp.');
}

function updateVisitRows(rows) {
  visitRows = rows;
  latestVisitCodes.clear();
  for (const visit of visitRows) {
    if (!latestVisitCodes.has(visit.patient_id)) {
      latestVisitCodes.set(visit.patient_id, visit.visit_code);
    }
  }
  renderVisits();
}

function latestVisitCode(patientId) {
  return latestVisitCodes.get(patientId);
}

const matchingName = name => name.toLocaleLowerCase('vi').normalize('NFD')
  .replace(/\p{M}/gu, '').replace(/đ/g, 'd').trim().replace(/\s+/g, ' ');

function openVisitAction(button, newPatientId = null) {
  const id = Number(button.dataset.visitId);
  const action = button.dataset.visitAction;
  const appointment = state.appointments.find(row => row.id === id);
  const visit = visitRows.find(row => row.appointment_id === id);
  if (!appointment || (action !== 'check-in' && !visit)) return;

  const names = { 'check-in': 'Tiếp nhận bệnh nhân', complete: 'Ghi kết quả khám', pay: 'Ghi nhận thu phí' };
  const patient = state.patients.find(row => row.id === appointment.patient_id);
  let fields = `<p class="wide">${escapeHTML(visit?.patient_name || patient?.name || appointment.patient_name)}</p>`;
  if (visit) fields += `<p class="wide">Mã khám <strong>${escapeHTML(visit.visit_code)}</strong></p>`;
  let canSubmit = true;
  if (action === 'check-in' && !patient) {
    const name = matchingName(appointment.patient_name);
    const matches = state.patients.filter(row => row.id === newPatientId || matchingName(row.name) === name);
    canSubmit = matches.length > 0;
    if (canSubmit) {
      fields += `<label class="wide">Hồ sơ trùng tên
        <select name="patient_id" required><option value="" disabled>Chọn mã bệnh nhân</option>
        ${matches.map(row => `<option value="${row.id}" ${row.id === newPatientId ? 'selected' : ''}>#${row.id} · ${escapeHTML(row.name)} · ${row.age} tuổi</option>`).join('')}
        </select></label>`;
    } else {
      fields += '<p class="wide">Chưa tìm thấy hồ sơ có cùng tên với lịch hẹn.</p>';
    }
    fields += '<div class="wide"><button type="button" class="button button-light" id="createVisitPatient">Tạo hồ sơ mới</button></div>';
  }
  if (action === 'complete') {
    fields += `<label class="wide">Chẩn đoán<textarea name="diagnosis" required maxlength="500" rows="2"></textarea></label>
      <label class="wide">Hướng xử trí<textarea name="care_plan" required maxlength="2000" rows="4"></textarea></label>
      <label>Phí khám (đồng)<input name="fee" type="number" required min="0" max="1000000000" step="1"></label>`;
  }
  if (action === 'pay') fields += `<p class="wide">Xác nhận đã thu ${formatFee.format(visit.fee)}.</p>`;

  visitAction = { id, action };
  $('visitModalTitle').textContent = names[action];
  $('visitFields').innerHTML = fields;
  const submit = $('visitForm').querySelector('.button-primary');
  submit.hidden = !canSubmit;
  submit.textContent = action === 'check-in' ? 'Tiếp nhận' : 'Lưu';
  const selection = $('visitFields').querySelector('select');
  if (selection && newPatientId === null) selection.value = '';
  $('createVisitPatient')?.addEventListener('click', () => {
    closeModal('visitModal');
    openPatientForm(null, saved => openVisitAction(button, saved.id));
    $('patientName').value = appointment.patient_name;
  });
  openModal('visitModal');
  ($('visitFields').querySelector('input,textarea,select') || $('visitForm').querySelector('[type="button"]')).focus();
}

$('visitSearch').addEventListener('input', renderVisits);
document.addEventListener('click', event => {
  const button = event.target.closest('[data-visit-action]');
  if (button) openVisitAction(button);
});
$('visitForm').addEventListener('submit', async event => {
  event.preventDefault();
  const { id, action } = visitAction;
  const form = event.currentTarget;
  const data = Object.fromEntries(new FormData(form));
  if (action === 'complete') data.fee = Number(data.fee);
  const submit = form.querySelector('.button-primary');
  if (submit.hidden || submit.disabled) return;
  submit.disabled = true;
  try {
    const result = await request(`/api/visits/${id}/${action}`, { method: 'POST', body: JSON.stringify(data) });
    if (action === 'check-in') {
      rebuildTree();
      renderBST();
      showTraceEmpty('Cây đã cân bằng sau khi tiếp nhận bệnh nhân.');
    }
    closeModal('visitModal');
    setView('visits');
    toast(action === 'check-in' ? `Đã tiếp nhận bệnh nhân. Mã khám ${result.visit_code}.` : 'Đã lưu thông tin lượt khám.');
    await loadAll();
  } catch (error) {
    toast(error.message, 'error');
  } finally {
    submit.disabled = false;
  }
});

start();
