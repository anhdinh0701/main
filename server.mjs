import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { handleVisits, installVisits } from './visits.mjs';
import { replyToChat } from './chat.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.join(ROOT, '.env');
if (fs.existsSync(envPath)) process.loadEnvFile(envPath);
const PUBLIC_DIR = path.join(ROOT, 'public');
const DATA_DIR = path.join(ROOT, 'data');
const DB_PATH = process.env.HOSPITAL_DB_PATH || path.join(DATA_DIR, 'hospital.sqlite');
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || (process.env.RENDER === 'true' ? '0.0.0.0' : '127.0.0.1');
fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
const db = new DatabaseSync(DB_PATH);
db.exec(`
  PRAGMA foreign_keys = ON;
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS patients (
    seq INTEGER PRIMARY KEY AUTOINCREMENT,
    id INTEGER NOT NULL UNIQUE CHECK(id > 0),
    name TEXT NOT NULL CHECK(length(trim(name)) > 0),
    age INTEGER NOT NULL CHECK(age BETWEEN 0 AND 130),
    gender TEXT NOT NULL CHECK(gender IN ('Male','Female','Other')),
    diagnosis TEXT NOT NULL CHECK(length(trim(diagnosis)) > 0),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS departments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    description TEXT NOT NULL DEFAULT '',
    color TEXT NOT NULL DEFAULT '#247d79'
  );
  CREATE TABLE IF NOT EXISTS doctors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    department_id INTEGER NOT NULL REFERENCES departments(id),
    title TEXT NOT NULL DEFAULT 'Bác sĩ',
    active INTEGER NOT NULL DEFAULT 1
  );
  CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id INTEGER REFERENCES patients(id) ON DELETE SET NULL,
    patient_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL DEFAULT '',
    department_id INTEGER REFERENCES departments(id),
    doctor_id INTEGER REFERENCES doctors(id),
    branch TEXT NOT NULL DEFAULT 'Cơ sở Hà Nội',
    visit_date TEXT NOT NULL,
    time_slot TEXT NOT NULL,
    reason TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'Chờ xác nhận' CHECK(status IN ('Chờ xác nhận','Đã xác nhận','Đã khám','Đã hủy')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(visit_date, time_slot);
  CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status);
`);
installVisits(db);

const samplePatients = [
  { id:205,name:'Nguyen Minh Anh',age:42,gender:'Female',diagnosis:'Acute Pneumonia' },
  { id:108,name:'Tran Quoc Bao',age:58,gender:'Male',diagnosis:'Atrial Fibrillation' },
  { id:312,name:'Le Thi Cam Tu',age:31,gender:'Female',diagnosis:'Type 2 Diabetes' },
  { id:102,name:'Pham Gia Huy',age:19,gender:'Male',diagnosis:'Radius Fracture' },
  { id:150,name:'Hoang Thu Trang',age:47,gender:'Female',diagnosis:'Essential Hypertension' },
  { id:250,name:'Vu Duc Manh',age:64,gender:'Male',diagnosis:'Acute Myocardial Infarct' },
  { id:410,name:'Doan Ngoc Linh',age:26,gender:'Female',diagnosis:'Chronic Gastritis' },
  { id:105,name:'Bui Thanh Son',age:35,gender:'Male',diagnosis:'Dengue Hemorrhagic Fever' },
  { id:130,name:'Dang Hai Yen',age:19,gender:'Female',diagnosis:'Bronchial Asthma' }
];
const departmentSeed = [
  ['Tim mạch','Khám và theo dõi sức khỏe tim mạch','#b94654'],
  ['Nội tổng quát','Khám sức khỏe và bệnh lý nội khoa','#257d79'],
  ['Nhi khoa','Chăm sóc sức khỏe trẻ em','#6677c8'],
  ['Sản phụ khoa','Chăm sóc sức khỏe phụ nữ','#b25c93'],
  ['Cơ xương khớp','Điều trị cơ, xương và khớp','#bd8034'],
  ['Tai mũi họng','Khám tai, mũi và họng','#2683a4']
];
const day = n => { const d = new Date(); d.setDate(d.getDate()+n); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
function seed() {
  if (db.prepare('SELECT COUNT(*) AS n FROM departments').get().n === 0) {
    db.exec('BEGIN');
    try {
      const put = db.prepare('INSERT INTO departments(name,description,color) VALUES(?,?,?)');
      for (const row of departmentSeed) put.run(...row);
      const docs = [
        ['BS. Nguyễn Minh Quân',1,'Bác sĩ chuyên khoa II'],['TS.BS. Lê Thu Hà',2,'Bác sĩ nội khoa'],
        ['BS. Trần Quốc Bảo',3,'Bác sĩ nhi khoa'],['BS. Phạm Ngọc Anh',4,'Bác sĩ chuyên khoa I'],
        ['BS. Hoàng Đức Long',5,'Bác sĩ chuyên khoa II'],['BS. Đỗ Khánh Linh',6,'Bác sĩ chuyên khoa I'],
        ['TS.BS. Vũ Thành Nam',1,'Tiến sĩ · Bác sĩ'],['BS. Bùi Thu Trang',2,'Bác sĩ nội khoa']
      ];
      const putDoc=db.prepare('INSERT INTO doctors(name,department_id,title) VALUES(?,?,?)');
      for(const d of docs)putDoc.run(...d);
      db.exec('COMMIT');
    } catch(e) { db.exec('ROLLBACK'); throw e; }
  }
  if (!db.prepare("SELECT 1 FROM sqlite_sequence WHERE name='patients'").get()) {
    const put=db.prepare('INSERT INTO patients(id,name,age,gender,diagnosis) VALUES(?,?,?,?,?)');
    for(const p of samplePatients)put.run(p.id,p.name,p.age,p.gender,p.diagnosis);
  }
  if (!db.prepare("SELECT 1 FROM sqlite_sequence WHERE name='appointments'").get()) {
    const rows=[
      [205,'Nguyen Minh Anh','0900000205','',1,1,'Cơ sở Hà Nội',day(0),'09:00','Tái khám tim mạch','Đã xác nhận'],
      [108,'Tran Quoc Bao','0900000108','',2,2,'Cơ sở Hà Nội',day(0),'10:30','Khám sức khỏe tổng quát','Chờ xác nhận'],
      [130,'Dang Hai Yen','0900000130','',3,3,'Cơ sở TP. Hồ Chí Minh',day(0),'14:00','Tư vấn sức khỏe','Đã xác nhận'],
      [250,'Vu Duc Manh','0900000250','',1,7,'Cơ sở Hà Nội',day(1),'08:30','Theo dõi sau điều trị','Chờ xác nhận'],
      [102,'Pham Gia Huy','0900000102','',5,5,'Cơ sở TP. Hồ Chí Minh',day(1),'15:00','Tái khám','Đã xác nhận']
    ];
    const put=db.prepare(`INSERT INTO appointments(patient_id,patient_name,phone,email,department_id,doctor_id,branch,visit_date,time_slot,reason,status)
      VALUES(?,?,?,?,?,?,?,?,?,?,?)`);
    for(const r of rows) {
      if (!db.prepare('SELECT 1 FROM patients WHERE id=?').get(r[0])) r[0] = null;
      put.run(...r);
    }
  }
}
seed();

const departments=()=>db.prepare('SELECT * FROM departments ORDER BY name').all();
const patients=()=>db.prepare('SELECT id,name,age,gender,diagnosis,created_at,updated_at FROM patients ORDER BY seq').all();
const appointments=(query='')=>{
  const where=query?`WHERE a.patient_name LIKE ? OR a.phone LIKE ? OR d.name LIKE ?`:'';
  const args=query?[`%${query}%`,`%${query}%`,`%${query}%`]:[];
  return db.prepare(`SELECT a.*, d.name AS department, doc.name AS doctor,
    EXISTS(SELECT 1 FROM visits v WHERE v.appointment_id=a.id) AS checked_in FROM appointments a
    LEFT JOIN departments d ON d.id=a.department_id LEFT JOIN doctors doc ON doc.id=a.doctor_id ${where}
    ORDER BY a.visit_date, a.time_slot, a.id`).all(...args);
};
const send=(res,status,data,headers={})=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...headers});res.end(JSON.stringify(data));};
const jsonBody=req=>new Promise((resolve,reject)=>{let body='';req.on('data',chunk=>{body+=chunk;if(body.length>1_000_000){reject(new Error('Dữ liệu gửi lên vượt quá giới hạn 1 MB.'));req.destroy();}});req.on('end',()=>{try{resolve(body?JSON.parse(body):{});}catch{reject(new Error('Nội dung JSON không hợp lệ.'));}});req.on('error',reject);});
const error=(res,status,message)=>send(res,status,{error:message});
function validPatient(p){return Number.isInteger(Number(p.id))&&Number(p.id)>0&&String(p.name||'').trim().length>0&&Number.isInteger(Number(p.age))&&Number(p.age)>=0&&Number(p.age)<=130&&['Male','Female','Other'].includes(p.gender)&&String(p.diagnosis||'').trim().length>0&&!String(p.name).includes('|')&&!String(p.diagnosis).includes('|');}
function validAppointment(a){const date=String(a.visit_date||''),time=String(a.time_slot||''),digits=String(a.phone||'').replace(/\D/g,'');const parsedDate=/^\d{4}-\d{2}-\d{2}$/.test(date)?new Date(`${date}T00:00:00`):new Date(NaN);const [hh,mm]=time.split(':').map(Number);return String(a.patient_name||'').trim().length>0&&digits.length>=8&&Number.isFinite(parsedDate.getTime())&&date>=day(0)&&Number.isInteger(hh)&&hh>=0&&hh<=23&&Number.isInteger(mm)&&mm>=0&&mm<=59&&Number.isInteger(Number(a.department_id))&&Number(a.department_id)>0&&Number.isInteger(Number(a.doctor_id))&&Number(a.doctor_id)>0;}
function safeStatic(urlPath){let decoded;try{decoded=decodeURIComponent(urlPath);}catch{return null;}if(decoded.includes('..')||decoded.includes('\\'))return null;let candidate=path.resolve(PUBLIC_DIR,'.'+decoded);if(!candidate.startsWith(PUBLIC_DIR+path.sep)&&candidate!==PUBLIC_DIR)return null;if(fs.existsSync(candidate)&&fs.statSync(candidate).isDirectory())candidate=path.join(candidate,'index.html');return fs.existsSync(candidate)?candidate:null;}
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon'};
const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  try {
    if(req.method==='GET'&&url.pathname==='/api/health')return send(res,200,{ok:true,storage:'SQLite',database:'data/hospital.sqlite'});
    if(url.pathname.startsWith('/api/')){
      if (req.method === 'POST' && url.pathname === '/api/chat') {
        if (!req.headers['content-type']?.startsWith('application/json') || req.headers['sec-fetch-site'] === 'cross-site') {
          return error(res, 403, 'Yêu cầu chatbot không hợp lệ.');
        }
        let body;
        try { body = await jsonBody(req); }
        catch { return error(res, 400, 'Nội dung JSON không hợp lệ.'); }
        return replyToChat(body, (status, data) => send(res, status, data));
      }
      if (await handleVisits(db, req, url.pathname, jsonBody, (status, data) => send(res, status, data))) return;
      if(req.method==='GET'&&url.pathname==='/api/overview'){
        const today=day(0);
        const total=db.prepare('SELECT COUNT(*) AS n FROM patients').get().n;
        const todayCount=db.prepare('SELECT COUNT(*) AS n FROM appointments WHERE visit_date=? AND status<>\'Đã hủy\'').get(today).n;
        const pending=db.prepare('SELECT COUNT(*) AS n FROM appointments WHERE status=\'Chờ xác nhận\'').get().n;
        const done=db.prepare('SELECT COUNT(*) AS n FROM appointments WHERE visit_date=? AND status=\'Đã khám\'').get(today).n;
        return send(res,200,{totalPatients:total,todayAppointments:todayCount,pendingAppointments:pending,completedToday:done,departmentCount:departments().length,today});
      }
      if(req.method==='GET'&&url.pathname==='/api/departments')return send(res,200,departments());
      if(req.method==='GET'&&url.pathname==='/api/doctors')return send(res,200,db.prepare(`SELECT doc.id,doc.name,doc.title,doc.department_id,d.name AS department FROM doctors doc JOIN departments d ON d.id=doc.department_id WHERE doc.active=1 ORDER BY d.name,doc.name`).all());
      if(req.method==='GET'&&url.pathname==='/api/patients'){
        const q=(url.searchParams.get('q')||'').trim();
        const rows=q?db.prepare(`SELECT id,name,age,gender,diagnosis,created_at,updated_at FROM patients WHERE CAST(id AS TEXT) LIKE ? OR name LIKE ? OR diagnosis LIKE ? ORDER BY seq`).all(`%${q}%`,`%${q}%`,`%${q}%`):patients();
        return send(res,200,rows);
      }
      if(req.method==='POST'&&url.pathname==='/api/patients'){
        const p=await jsonBody(req);if(!validPatient(p))return error(res,400,'Thông tin bệnh nhân không hợp lệ. Kiểm tra ID, họ tên, tuổi, giới tính và chẩn đoán.');
        if(db.prepare('SELECT 1 FROM patients WHERE id=?').get(Number(p.id)))return error(res,409,'Mã bệnh nhân đã tồn tại.');
        try{db.prepare('INSERT INTO patients(id,name,age,gender,diagnosis) VALUES(?,?,?,?,?)').run(Number(p.id),p.name.trim(),Number(p.age),p.gender,p.diagnosis.trim());}
        catch(e){return error(res,400,e.message);}
        return send(res,201,db.prepare('SELECT id,name,age,gender,diagnosis FROM patients WHERE id=?').get(Number(p.id)));
      }
      const patientMatch=url.pathname.match(/^\/api\/patients\/(\d+)$/);
      if(patientMatch&&req.method==='PUT'){
        const id=Number(patientMatch[1]),p=await jsonBody(req);if(Number(p.id)!==id)return error(res,400,'Không được thay đổi mã bệnh nhân.');if(!validPatient(p))return error(res,400,'Thông tin bệnh nhân không hợp lệ.');
        const result=db.prepare(`UPDATE patients SET name=?,age=?,gender=?,diagnosis=?,updated_at=datetime('now') WHERE id=?`).run(p.name.trim(),Number(p.age),p.gender,p.diagnosis.trim(),id);
        if(!result.changes)return error(res,404,'Không tìm thấy bệnh nhân.');return send(res,200,db.prepare('SELECT id,name,age,gender,diagnosis FROM patients WHERE id=?').get(id));
      }
      if(patientMatch&&req.method==='DELETE'){
        if (db.prepare('SELECT 1 FROM visits WHERE patient_id=?').get(Number(patientMatch[1]))) return error(res,409,'Hồ sơ đã có lịch sử khám.');
        const result=db.prepare('DELETE FROM patients WHERE id=?').run(Number(patientMatch[1]));if(!result.changes)return error(res,404,'Không tìm thấy bệnh nhân.');return send(res,200,{ok:true});
      }
      if(req.method==='GET'&&url.pathname==='/api/patients/export'){
        const text=patients().slice().sort((a,b)=>a.id-b.id).map(p=>`${p.id}|${p.name}|${p.age}|${p.gender}|${p.diagnosis}`).join('\n')+'\n';
        res.writeHead(200,{'Content-Type':'text/plain; charset=utf-8','Content-Disposition':'attachment; filename="patients.txt"'});return res.end(text);
      }
      if(req.method==='POST'&&url.pathname==='/api/patients/import'){
        const {content}=await jsonBody(req);if(typeof content!=='string')return error(res,400,'Thiếu nội dung patients.txt.');
        const rows=[],seen=new Set();let skipped=0;
        for(const line of content.split(/\n/)){if(!line||line==='\r')continue;const parts=line.replace(/\r$/,'').split('|');if(parts.length!==5){skipped++;continue;}const [id,name,age,gender,diagnosis]=parts;const p={id:Number(id),name,age:Number(age),gender,diagnosis};if(!/^\d+$/.test(id)||!/^\d+$/.test(age)||!validPatient(p)||seen.has(p.id)){skipped++;continue;}seen.add(p.id);rows.push(p);}
        if(!rows.length)return error(res,400,'Tệp không có hồ sơ hợp lệ; dữ liệu hiện có được giữ nguyên.');
        if (db.prepare('SELECT 1 FROM visits LIMIT 1').get()) return error(res,409,'Không thể thay thế danh sách khi đã có lịch sử khám.');
        db.exec('BEGIN');try{db.exec('DELETE FROM patients');const put=db.prepare('INSERT INTO patients(id,name,age,gender,diagnosis) VALUES(?,?,?,?,?)');for(const p of rows)put.run(p.id,p.name.trim(),p.age,p.gender,p.diagnosis.trim());db.exec('COMMIT');}catch(e){db.exec('ROLLBACK');throw e;}
        return send(res,200,{loaded:rows.length,skipped,patients:patients()});
      }
      if(req.method==='GET'&&url.pathname==='/api/appointments')return send(res,200,appointments((url.searchParams.get('q')||'').trim()));
      if(req.method==='POST'&&url.pathname==='/api/appointments'){
        const a=await jsonBody(req);if(!validAppointment(a))return error(res,400,'Thông tin đặt lịch chưa hợp lệ. Kiểm tra họ tên, số điện thoại, ngày, giờ và chuyên khoa.');
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(a.time_slot) ||
            new Date(`${a.visit_date}T00:00:00Z`).toISOString().slice(0,10) !== a.visit_date) {
          return error(res,400,'Ngày hoặc giờ khám không hợp lệ.');
        }
        const doc=db.prepare('SELECT id,department_id FROM doctors WHERE id=? AND active=1').get(Number(a.doctor_id));if(!doc||doc.department_id!==Number(a.department_id))return error(res,400,'Bác sĩ không thuộc chuyên khoa đã chọn.');
        if (db.prepare(`SELECT 1 FROM appointments WHERE doctor_id=? AND visit_date=? AND time_slot=? AND status<>'Đã hủy'`).get(doc.id,a.visit_date,a.time_slot)) {
          return error(res,409,'Bác sĩ đã có lịch trong khung giờ này.');
        }
        const patientId=a.patient_id?Number(a.patient_id):null;if(patientId&&!db.prepare('SELECT id FROM patients WHERE id=?').get(patientId))return error(res,400,'Không tìm thấy mã bệnh nhân đã chọn.');
        const result=db.prepare(`INSERT INTO appointments(patient_id,patient_name,phone,email,department_id,doctor_id,branch,visit_date,time_slot,reason,status)
          VALUES(?,?,?,?,?,?,?,?,?,?,'Chờ xác nhận')`).run(patientId,String(a.patient_name).trim(),String(a.phone).trim(),String(a.email||'').trim(),Number(a.department_id),Number(a.doctor_id),String(a.branch||'Cơ sở Hà Nội'),a.visit_date,a.time_slot,String(a.reason||'').trim());
        return send(res,201,db.prepare(`SELECT a.*,d.name AS department,doc.name AS doctor FROM appointments a LEFT JOIN departments d ON d.id=a.department_id LEFT JOIN doctors doc ON doc.id=a.doctor_id WHERE a.id=?`).get(Number(result.lastInsertRowid)));
      }
      const apptMatch=url.pathname.match(/^\/api\/appointments\/(\d+)$/);
      if(apptMatch&&req.method==='PATCH'){
        const {status}=await jsonBody(req);
        const id=Number(apptMatch[1]);
        const appointment=db.prepare('SELECT status FROM appointments WHERE id=?').get(id);
        if (!appointment) return error(res,404,'Không tìm thấy lịch hẹn.');
        const next={'Chờ xác nhận':['Đã xác nhận','Đã hủy'],'Đã xác nhận':['Đã hủy']};
        if (!next[appointment.status]?.includes(status) || db.prepare('SELECT 1 FROM visits WHERE appointment_id=?').get(id)) {
          return error(res,409,'Không thể đổi sang trạng thái này.');
        }
        const result=db.prepare('UPDATE appointments SET status=? WHERE id=?').run(status,Number(apptMatch[1]));if(!result.changes)return error(res,404,'Không tìm thấy lịch hẹn.');return send(res,200,{ok:true,status});
      }
      if(apptMatch&&req.method==='DELETE'){
        const appointment=db.prepare('SELECT status FROM appointments WHERE id=?').get(Number(apptMatch[1]));
        if (appointment && (appointment.status!=='Đã hủy' || db.prepare('SELECT 1 FROM visits WHERE appointment_id=?').get(Number(apptMatch[1])))) return error(res,409,'Chỉ xóa lịch hẹn đã hủy.');
        const result=db.prepare('DELETE FROM appointments WHERE id=?').run(Number(apptMatch[1]));if(!result.changes)return error(res,404,'Không tìm thấy lịch hẹn.');return send(res,200,{ok:true});
      }
      if(req.method==='POST'&&url.pathname==='/api/demo/reset'){
        db.exec('BEGIN');try{db.exec('DELETE FROM visits; DELETE FROM appointments; DELETE FROM patients;');const put=db.prepare('INSERT INTO patients(id,name,age,gender,diagnosis) VALUES(?,?,?,?,?)');for(const p of samplePatients)put.run(p.id,p.name,p.age,p.gender,p.diagnosis);db.exec('COMMIT');}catch(e){db.exec('ROLLBACK');throw e;}return send(res,200,{ok:true,patients:patients()});
      }
      return error(res,404,'Không tìm thấy API.');
    }
    if(req.method!=='GET'&&req.method!=='HEAD')return error(res,405,'Phương thức không được hỗ trợ.');
    const file=safeStatic(url.pathname==='/'?'/index.html':url.pathname);
    if(!file)return error(res,404,'Không tìm thấy trang.');
    const ext=path.extname(file);res.writeHead(200,{'Content-Type':mime[ext]||'application/octet-stream','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});if(req.method==='HEAD')return res.end();fs.createReadStream(file).pipe(res);
  } catch(e) {
    console.error(e);
    if(!res.headersSent)send(res,500,{error:'Lỗi máy chủ. Xem nhật ký terminal để biết chi tiết.'});else res.end();
  }
});
server.listen(PORT,HOST,()=>console.log(`Hospital portal running at http://${HOST}:${PORT}\nSQLite database: ${DB_PATH}`));
process.on('SIGINT',()=>{db.close();server.close(()=>process.exit(0));});
