'use strict';
const $=id=>document.getElementById(id);
class BSTNode{constructor(data){this.data={...data};this.left=null;this.right=null;}}
class BSTree{
  constructor(){this.root=null;}
  insert(record){if(this.root===null){this.root=new BSTNode(record);return true;}let f=null,p=this.root;while(p!==null){if(record.id===p.data.id)return false;f=p;p=record.id<p.data.id?p.left:p.right;}if(record.id<f.data.id)f.left=new BSTNode(record);else f.right=new BSTNode(record);return true;}
  findNode(p,id){if(p===null||p.data.id===id)return p;return id<p.data.id?this.findNode(p.left,id):this.findNode(p.right,id);}
  search(id){const p=this.findNode(this.root,id);return p?{...p.data}:null;}
  searchTrace(id){const steps=[],path=[];const walk=p=>{if(!p)return null;path.push(p.data.id);if(id===p.data.id){steps.push(`Bước ${steps.length+1}: thăm ID ${p.data.id} = ${id} [KHỚP]`);return p;}if(id<p.data.id){steps.push(`Bước ${steps.length+1}: thăm ID ${p.data.id} (${id} < ${p.data.id} → đi trái)`);return walk(p.left);}steps.push(`Bước ${steps.length+1}: thăm ID ${p.data.id} (${id} > ${p.data.id} → đi phải)`);return walk(p.right);};const node=walk(this.root);return{found:node?{...node.data}:null,steps,path};}
  removeTrace(id){const target=this.findNode(this.root,id);if(!target)return{found:false,lines:[`→ Không tìm thấy ID ${id}; cây không thay đổi.`],predecessor:null,path:[]};const path=this.searchTrace(id).path;let predecessor=null;const lines=[];if(!target.left&&!target.right)lines.push(`→ Trường hợp 1 (nút lá): ngắt liên kết ID ${id} và xóa nút.`);else if(!target.left||!target.right){const child=target.left||target.right;lines.push(`→ Trường hợp 2 (một con): nút cha nhận nút con ID ${child.data.id}, sau đó xóa ID ${id}.`);}else{lines.push('→ Trường hợp 3 (hai con - xóa bằng cách sao chép):');let p=target.left;const route=[p.data.id];while(p.right){p=p.right;route.push(p.data.id);}predecessor={...p.data};lines.push(`  Đi trái đến ${route[0]}${route.slice(1).map(n=>` → đi phải đến ${n}`).join('')}`);lines.push(`  Nút tiền nhiệm = ID ${p.data.id} (${p.data.name})${p.left?` [có con trái ID ${p.left.data.id}, sẽ được nối lại]`:''}`);lines.push(`  Sao chép toàn bộ hồ sơ ID ${p.data.id} vào vị trí ${id}, rồi xóa nút tiền nhiệm cũ.`);}return{found:true,lines,predecessor,path};}
  remove(id){let removed=false;const walk=(p,key)=>{if(!p)return null;if(key<p.data.id){p.left=walk(p.left,key);return p;}if(key>p.data.id){p.right=walk(p.right,key);return p;}removed=true;if(!p.left)return p.right;if(!p.right)return p.left;let pred=p.left;while(pred.right)pred=pred.right;p.data={...pred.data};p.left=walk(p.left,pred.data.id);return p;};this.root=walk(this.root,id);return removed;}
  traverse(order='in'){const a=[];const walk=p=>{if(!p)return;if(order==='pre')a.push(p.data);walk(p.left);if(order==='in')a.push(p.data);walk(p.right);if(order==='post')a.push(p.data);};walk(this.root);return a;}
  height(){const h=p=>p?1+Math.max(h(p.left),h(p.right)):0;return h(this.root);}
  stats(){const rows=this.traverse('in');if(!rows.length)return{count:0,avg:0,youngest:null,oldest:null};let sum=0,y=rows[0],o=rows[0];for(const p of rows){sum+=p.age;if(p.age<y.age)y=p;if(p.age>o.age)o=p;}return{count:rows.length,avg:sum/rows.length,youngest:y,oldest:o};}
  rotated(){const out=[];const walk=(p,d)=>{if(!p)return;walk(p.right,d+1);out.push(`${' '.repeat(d*4)}${p.data.id} (${p.data.name}, ${p.data.age})`);walk(p.left,d+1);};walk(this.root,0);return out;}
}
const state={patients:[],appointments:[],departments:[],doctors:[],view:'overview',editPatientId:null,treeView:'graph',tree:new BSTree(),tracePath:[],predecessorId:null};
const todayISO=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
const viDate=(value,opts={day:'2-digit',month:'short'})=>value?new Intl.DateTimeFormat(portalLanguage === 'en' ? 'en-GB' : 'vi-VN',opts).format(new Date(`${value}T00:00:00`)):'—';
const viNumber=n=>new Intl.NumberFormat('vi-VN').format(Number(n)||0);
const genderName={Male:'Nam',Female:'Nữ',Other:'Khác'};
const statusClass={'Chờ xác nhận':'status-pending','Đã xác nhận':'status-confirmed','Đã khám':'status-done','Đã hủy':'status-cancelled'};
const departmentIcons=['♡','✚','♧','☼','⌁','◌','✦'];
const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function request(url,options={}){const response=await fetch(url,{...options,headers:{...(options.body?{'Content-Type':'application/json'}:{}),...(options.headers||{})}});const type=response.headers.get('content-type')||'';const data=type.includes('application/json')?await response.json():await response.text();if(!response.ok)throw new Error(data?.error||'Yêu cầu không thành công.');return data;}
function toast(message,type=''){const node=document.createElement('div');node.className=`toast ${type}`;node.textContent=message;$('toastStack').appendChild(node);setTimeout(()=>node.remove(),3600);}
function traceLine(message,type=''){const line=document.createElement('div');line.className=`trace-line ${type}`;line.textContent=message;$('traceBox').appendChild(line);$('traceBox').scrollTop=$('traceBox').scrollHeight;}
function resetTrace(){ $('traceBox').replaceChildren(); }
function showTraceEmpty(message='Chạy tìm kiếm hoặc duyệt cây để xem dấu vết.'){const e=document.createElement('div');e.className='trace-empty';e.textContent=message;$('traceBox').replaceChildren(e);}
function openModal(id){const el=$(id);el.classList.add('open');el.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';}
function closeModal(id){const el=$(id);el.classList.remove('open');el.setAttribute('aria-hidden','true');document.body.style.overflow='';}
function setView(view){state.view=view;document.querySelectorAll('.nav-link').forEach(b=>b.classList.toggle('active',b.dataset.view===view));document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id===`view-${view}`));const titles={overview:'Tổng quan',patients:'Hồ sơ bệnh nhân',appointments:'Lịch hẹn khám',bst:'Cấu trúc cây BST',analytics:'Phân tích hiệu năng',visits:'Khám và thu phí'};$('pageTitle').textContent=titles[view]||'Tổng quan';$('sidebar').classList.remove('open');if(view==='bst')renderBST();}
let showingSkewedTree = false;

function rebuildTree(rows = state.patients) {
  const sorted = [...rows].sort((a, b) => a.id - b.id);
  function build(start, count) {
    if (count === 0) return null;

    // Fill the shallow levels, then place the remaining nodes from left to right.
    const lastLevelCapacity = 2 ** Math.floor(Math.log2(count));
    const leftCapacity = Math.floor(lastLevelCapacity / 2);
    const lastLevelCount = count - (lastLevelCapacity - 1);
    const leftCount = Math.max(0, leftCapacity - 1) + Math.min(leftCapacity, lastLevelCount);
    const rootIndex = start + leftCount;
    const node = new BSTNode(sorted[rootIndex]);
    node.left = build(start, leftCount);
    node.right = build(rootIndex + 1, count - leftCount - 1);
    return node;
  }

  state.tree = new BSTree();
  state.tree.root = build(0, sorted.length);
  state.tracePath = [];
  state.predecessorId = null;
  showingSkewedTree = false;
  $('simulateReload').textContent = 'Mô phỏng cây lệch';
}
let loadSequence = 0;

async function loadAll() {
  const sequence = ++loadSequence;
  try {
    const endpoints = ['patients', 'appointments', 'departments', 'doctors', 'overview', 'visits'];
    const [patients, appointments, departments, doctors, overview, visits] = await Promise.all(
      endpoints.map(endpoint => request(`/api/${endpoint}`, { cache: 'no-store' }))
    );
    if (sequence !== loadSequence) return;

    Object.assign(state, { patients, appointments, departments, doctors });
    rebuildTree();
    renderOverview(overview);
    renderPatients();
    renderAppointments();
    renderDepartments();
    updateNavCounts();
    fillBookingOptions();
    updateVisitRows(visits);
    if (state.view === 'bst') {
      renderBST();
      showTraceEmpty();
    }
  } catch (error) {
    if (sequence === loadSequence) toast(`Không tải được dữ liệu: ${error.message}`, 'error');
  }
}
function updateNavCounts(){$('navPatientCount').textContent=state.patients.length;$('navAppointmentCount').textContent=state.appointments.filter(a=>a.status==='Chờ xác nhận').length;}
function renderOverview(overview){$('statPatients').textContent=viNumber(overview.totalPatients);$('statToday').textContent=viNumber(overview.todayAppointments);$('statPending').textContent=viNumber(overview.pendingAppointments);$('statCompleted').textContent=viNumber(overview.completedToday);$('departmentCount').textContent=`${overview.departmentCount} khoa`;const upcoming=state.appointments.filter(a=>a.status!=='Đã hủy'&&a.visit_date>=todayISO()).sort((a,b)=>`${a.visit_date} ${a.time_slot}`.localeCompare(`${b.visit_date} ${b.time_slot}`)).slice(0,4);const box=$('upcomingList');if(!upcoming.length){box.innerHTML='<div class="empty-state">Chưa có lịch hẹn sắp tới.</div>';return;}box.innerHTML=upcoming.map(a=>`<div class="appointment-preview"><div class="time-block"><b>${escapeHTML(a.time_slot)}</b><small>${escapeHTML(viDate(a.visit_date))}</small></div><div><div class="preview-name">${escapeHTML(a.patient_name)}</div><div class="preview-meta">${escapeHTML(a.department||'Chưa chọn chuyên khoa')} · ${escapeHTML(a.doctor||'Đang phân công')}</div></div><span class="status-badge ${statusClass[a.status]||''}">${escapeHTML(a.status)}</span></div>`).join('');}
function renderDepartments(){const box=$('departmentGrid');box.innerHTML=state.departments.map((d,i)=>`<div class="department-card"><span class="department-icon" style="--dept-bg:${escapeHTML(d.color)}18;--dept-color:${escapeHTML(d.color)}">${departmentIcons[i%departmentIcons.length]}</span><span><b>${escapeHTML(d.name)}</b><small>${escapeHTML(d.description)}</small></span></div>`).join('');}
function initials(name){return String(name||'').trim().split(/\s+/).slice(-2).map(x=>x[0]||'').join('').toUpperCase();}
function renderPatients(){const q=$('patientSearch').value.trim().toLowerCase();const rows=state.patients.filter(p=>`${p.id} ${p.name} ${p.diagnosis} ${genderName[p.gender]}`.toLowerCase().includes(q));$('patientResultCount').textContent=`${rows.length} hồ sơ phù hợp · ${state.patients.length} tổng cộng`;$('patientTableFoot').textContent=`Đang hiển thị ${rows.length} hồ sơ`;$('patientTable').innerHTML=rows.length?rows.map(p=>`<tr><td><span class="patient-id">${p.id}</span></td><td><div class="person-cell"><span class="person-avatar">${escapeHTML(initials(p.name))}</span><span><span class="person-name">${escapeHTML(p.name)}</span><span class="person-sub">Hồ sơ bệnh nhân</span></span></div></td><td>${p.age}</td><td><span class="gender-tag">${genderName[p.gender]||'Khác'}</span></td><td>${escapeHTML(p.diagnosis)}</td><td><div class="table-actions"><button class="table-action" data-patient-edit="${p.id}">Sửa</button><button class="table-action delete" data-patient-delete="${p.id}">Xóa</button></div></td></tr>`).join(''):'<tr><td colspan="6" class="empty-state">Không tìm thấy hồ sơ phù hợp.</td></tr>';}
function renderAppointments(){const q=$('appointmentSearch').value.trim().toLowerCase(),status=$('appointmentStatusFilter').value;const rows=state.appointments.filter(a=>(!status||a.status===status)&&`${a.patient_name} ${a.phone} ${a.department} ${a.doctor}`.toLowerCase().includes(q));$('appointmentResultCount').textContent=`${rows.length} lịch hẹn`;$('appointmentTable').innerHTML=rows.length?rows.map(a=>`<tr><td class="date-cell"><b>${escapeHTML(viDate(a.visit_date,{day:'2-digit',month:'short',year:'numeric'}))}</b><small>${escapeHTML(a.time_slot)}</small></td><td><div class="person-cell"><span class="person-avatar">${escapeHTML(initials(a.patient_name))}</span><span><span class="person-name">${escapeHTML(a.patient_name)}</span><span class="person-sub">${escapeHTML(a.phone)}</span></span></div></td><td>${escapeHTML(a.department||'—')}</td><td>${escapeHTML(a.doctor||'—')}</td><td>${escapeHTML(a.branch)}</td><td><span class="status-badge ${statusClass[a.status]||''}">${escapeHTML(a.status)}</span></td><td><div class="appointment-actions">${appointmentButtons(a)}</div></td></tr>`).join(''):'<tr><td colspan="7" class="empty-state">Chưa có lịch hẹn phù hợp.</td></tr>';}
function appointmentButtons(a){if(a.status==='Chờ xác nhận')return `<button class="table-action" data-status="Đã xác nhận" data-appointment="${a.id}">Xác nhận</button><button class="table-action delete" data-status="Đã hủy" data-appointment="${a.id}">Hủy</button>`;if(a.checked_in && a.status==='Đã xác nhận')return '<span>Đã tiếp nhận</span>';if(a.status==='Đã xác nhận')return `<button class="table-action" data-visit-action="check-in" data-visit-id="${a.id}">Tiếp nhận</button><button class="table-action delete" data-status="Đã hủy" data-appointment="${a.id}">Hủy</button>`;if(a.status!=='Đã hủy')return '—';return `<button class="table-action delete" data-appointment-delete="${a.id}">Xóa</button>`;}
function fillBookingOptions(){const dep=$('bookingDepartment'),current=dep.value;dep.innerHTML=state.departments.map(d=>`<option value="${d.id}">${escapeHTML(d.name)}</option>`).join('');if(state.departments.some(d=>String(d.id)===current))dep.value=current;const pat=$('bookingPatient'),selected=pat.value;pat.innerHTML='<option value="">Bệnh nhân mới / chưa có mã</option>'+state.patients.map(p=>`<option value="${p.id}">${p.id} · ${escapeHTML(p.name)}</option>`).join('');if(state.patients.some(p=>String(p.id)===selected))pat.value=selected;fillDoctorOptions();}
function fillDoctorOptions(){const depId=Number($('bookingDepartment').value),doctors=state.doctors.filter(d=>d.department_id===depId);$('bookingDoctor').innerHTML=doctors.map(d=>`<option value="${d.id}">${escapeHTML(d.name)} · ${escapeHTML(d.title)}</option>`).join('');}
function openBooking(){fillBookingOptions();$('bookingDate').min=todayISO();$('bookingDate').value=todayISO();$('appointmentForm').reset();$('bookingDate').min=todayISO();$('bookingDate').value=todayISO();fillBookingOptions();openModal('appointmentModal');}
let afterPatientSave = null;
function openPatientForm(patient=null,onSave=null){afterPatientSave=onSave;state.editPatientId=patient?.id??null;$('patientForm').reset();$('patientId').disabled=!!patient;$('patientModalTitle').textContent=patient?'Cập nhật hồ sơ bệnh nhân':'Thêm hồ sơ bệnh nhân';$('patientSubmit').textContent=patient?'Lưu thay đổi':'Lưu hồ sơ';if(patient){$('patientId').value=patient.id;$('patientAge').value=patient.age;$('patientName').value=patient.name;$('patientGender').value=patient.gender;$('patientDiagnosis').value=patient.diagnosis;}openModal('patientModal');}
function renderBST(){const stats=state.tree.stats();$('treeSummary').textContent=`${stats.count} nút · cây sắp xếp theo mã bệnh nhân`;$('bstHeight').textContent=`Chiều cao: ${state.tree.height()}`;$('bstCount').textContent=stats.count;$('bstAverage').textContent=`${stats.avg.toFixed(1)} tuổi`;$('bstYoungest').textContent=stats.youngest?`${stats.youngest.name} · ID ${stats.youngest.id} · ${stats.youngest.age} tuổi`:'—';$('bstOldest').textContent=stats.oldest?`${stats.oldest.name} · ID ${stats.oldest.id} · ${stats.oldest.age} tuổi`:'—';$('bstCanvas').classList.toggle('hidden',state.treeView!=='graph');$('rotatedView').classList.toggle('hidden',state.treeView!=='rotated');$('rotatedView').textContent=state.tree.root?state.tree.rotated().join('\n'):'(cây rỗng)';const out=state.tree.traverse('in');$('traversalIds').textContent=`Dãy ID: ${out.length?out.map(x=>x.id).join(' '):'—'}`;renderTreeGraphic();renderTraversalTable();}
function renderTreeGraphic(){const box=$('bstCanvas');box.replaceChildren();if(!state.tree.root){const e=document.createElement('div');e.className='empty-state';e.textContent='Cây đang rỗng · khôi phục dữ liệu mẫu hoặc thêm bệnh nhân';box.appendChild(e);return;}const sorted=state.tree.traverse('in'),rank=new Map(sorted.map((x,i)=>[x.id,i])),coords=[];const walk=(p,d)=>{if(!p)return;walk(p.left,d+1);coords.push({p,x:52+rank.get(p.data.id)*70,y:42+d*67});walk(p.right,d+1);};walk(state.tree.root,0);const width=Math.max(650,105+sorted.length*70),height=Math.max(260,75+state.tree.height()*67),map=new Map(coords.map(c=>[c.p.data.id,c])),svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox',`0 0 ${width} ${height}`);svg.setAttribute('width',width);svg.setAttribute('height',height);for(const c of coords){for(const child of [c.p.left,c.p.right])if(child){const cc=map.get(child.data.id),line=document.createElementNS(svg.namespaceURI,'line');line.setAttribute('x1',c.x);line.setAttribute('y1',c.y+17);line.setAttribute('x2',cc.x);line.setAttribute('y2',cc.y-17);line.setAttribute('class','tree-edge');svg.appendChild(line);}}for(const c of coords){const g=document.createElementNS(svg.namespaceURI,'g');g.setAttribute('class',`tree-node${c.p===state.tree.root?' root':''}${state.tracePath.includes(c.p.data.id)?' path':''}${state.predecessorId===c.p.data.id?' pred':''}`);g.dataset.id=c.p.data.id;g.setAttribute('transform',`translate(${c.x},${c.y})`);const circle=document.createElementNS(svg.namespaceURI,'circle');circle.setAttribute('r','19');g.appendChild(circle);const id=document.createElementNS(svg.namespaceURI,'text');id.setAttribute('y','-1');id.textContent=c.p.data.id;g.appendChild(id);const age=document.createElementNS(svg.namespaceURI,'text');age.setAttribute('y','11');age.setAttribute('class','age-label');age.textContent=`${c.p.data.age} tuổi`;g.appendChild(age);svg.appendChild(g);}box.appendChild(svg);}
function renderTraversalTable(order='in'){const rows=state.tree.traverse(order);const names={in:'In-order · ID tăng dần',pre:'Pre-order · nút gốc trước',post:'Post-order · nút con trước'};$('traversalTitle').textContent=names[order];$('traversalTable').innerHTML=rows.length?rows.map((p,i)=>`<tr><td>${i+1}</td><td><span class="patient-id">${p.id}</span></td><td>${escapeHTML(p.name)}</td><td>${p.age}</td><td>${escapeHTML(p.diagnosis)}</td></tr>`).join(''):'<tr><td colspan="5" class="empty-state">Cây đang rỗng.</td></tr>';}
async function runSearch(id){if(!Number.isInteger(id)||id<1){toast('Nhập mã bệnh nhân là số nguyên dương.','error');return;}const result=state.tree.searchTrace(id);state.tracePath=result.path;state.predecessorId=null;renderBST();showTraceEmpty('');resetTrace();traceLine(`[Dấu vết tìm kiếm] Đang tìm bệnh nhân ID ${id}`,'info');result.steps.forEach(line=>traceLine(line));if(!result.found)traceLine('→ Đã đến nullptr (không tìm thấy)');traceLine(`Kết quả: ${result.found?'TÌM THẤY':'KHÔNG TÌM THẤY'} · Số nút đã thăm: ${result.path.length}`,result.found?'info':'warn');if(result.found)traceLine(`Hồ sơ: ${result.found.name} · ${result.found.age} tuổi · ${result.found.diagnosis}`);else toast(`Không tìm thấy bệnh nhân ID ${id}.`);const visitCode=result.found?latestVisitCode(id):null;if(visitCode)traceLine(`Mã khám gần nhất: ${visitCode}`,'info');}
async function deletePatientFromBST(id){const trace=state.tree.removeTrace(id);if(!trace.found){resetTrace();traceLine(`[Dấu vết xóa] ${trace.lines[0]}`,'warn');toast(`Không tìm thấy bệnh nhân ID ${id}.`,'error');return;}state.tracePath=trace.path;state.predecessorId=trace.predecessor?.id??null;renderBST();resetTrace();traceLine(`[Dấu vết xóa] Mô phỏng xóa bệnh nhân ID ${id}`,'info');trace.lines.forEach(l=>traceLine(l));if(!confirm(`Xóa hồ sơ bệnh nhân ID ${id}? Chi tiết thao tác đã được hiển thị.`))return;try{await request(`/api/patients/${id}`,{method:'DELETE'});await loadAll();traceLine(`[Thành công] Đã xóa hồ sơ ID ${id}.`,'info');toast(`Đã xóa hồ sơ ID ${id}.`);}catch(e){toast(e.message,'error');}}
function renderBenchmark(){const data=[{n:7,b:2.43,r:2.71,s:4},{n:31,b:4.16,r:4.77,s:16},{n:127,b:6.06,r:7.35,s:64},{n:511,b:8.02,r:10.60,s:256}],max=256,labels=[['Cân bằng','balanced'],['Ngẫu nhiên','random'],['Nạp In-order','skewed']];$('benchmarkChart').innerHTML=data.map(row=>`<div class="bench-row"><div class="bench-n">n = ${row.n}</div><div class="bench-bars">${[['Cân bằng',row.b,'fill-balanced'],['Ngẫu nhiên',row.r,'fill-random'],['Nạp In-order',row.s,'fill-skewed']].map(([label,value,cls])=>`<div class="bench-line"><span>${label}</span><span class="bench-track"><span class="bench-fill ${cls}" style="display:block;width:${Math.max(value/max*100,1.2)}%"></span></span><b class="bench-value">${Number(value).toFixed(2)}</b></div>`).join('')}</div></div>`).join('');}
function populateDate(){const now=new Date();$('todayLabel').textContent=new Intl.DateTimeFormat(portalLanguage === 'en' ? 'en-GB' : 'vi-VN',{weekday:'short',day:'numeric',month:'short',year:'numeric'}).format(now);}
function bindEvents(){document.querySelectorAll('[data-view]').forEach(el=>el.addEventListener('click',()=>setView(el.dataset.view)));document.querySelectorAll('[data-action="book"]').forEach(el=>el.addEventListener('click',openBooking));$('menuButton').addEventListener('click',()=>$('sidebar').classList.toggle('open'));$('overviewRefresh').addEventListener('click',loadAll);$('addPatientButton').addEventListener('click',()=>openPatientForm());document.querySelectorAll('[data-close]').forEach(el=>el.addEventListener('click',()=>{const id=el.dataset.close;closeModal(id);}));document.querySelectorAll('.modal-layer').forEach(el=>el.addEventListener('click',e=>{if(e.target===el)closeModal(el.id);}));$('patientSearch').addEventListener('input',renderPatients);$('appointmentSearch').addEventListener('input',renderAppointments);$('appointmentStatusFilter').addEventListener('change',renderAppointments);$('bookingDepartment').addEventListener('change',fillDoctorOptions);$('bookingPatient').addEventListener('change',()=>{const p=state.patients.find(x=>String(x.id)===$('bookingPatient').value);if(p)$('bookingName').value=p.name;});$('patientForm').addEventListener('submit',savePatient);$('appointmentForm').addEventListener('submit',saveAppointment);$('patientTable').addEventListener('click',patientTableAction);$('appointmentTable').addEventListener('click',appointmentTableAction);$('exportPatients').addEventListener('click',exportPatients);$('importPatients').addEventListener('change',importPatients);$('bstSearchForm').addEventListener('submit',e=>{e.preventDefault();runSearch(Number($('bstSearchId').value));});$('testSearch130').addEventListener('click',()=>runSearch(130));$('testDelete205').addEventListener('click',()=>deletePatientFromBST(205));$('resetSamples').addEventListener('click',resetDemo);$('simulateReload').addEventListener('click',simulateReload);document.querySelectorAll('[data-tree-view]').forEach(b=>b.addEventListener('click',()=>{state.treeView=b.dataset.treeView;document.querySelectorAll('[data-tree-view]').forEach(x=>x.classList.toggle('active',x===b));renderBST();}));$('runTraversal').addEventListener('click',animateTraversal);document.querySelectorAll('.tab-btn').forEach(()=>{});document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.querySelectorAll('.modal-layer.open').forEach(m=>closeModal(m.id));}});}
async function savePatient(event) {
  event.preventDefault();
  const submit = $('patientSubmit');
  if (submit.disabled) return;

  const editId = state.editPatientId;
  const onSave = afterPatientSave;
  const patient = {
    id: editId ?? Number($('patientId').value),
    name: $('patientName').value.trim(),
    age: Number($('patientAge').value),
    gender: $('patientGender').value,
    diagnosis: $('patientDiagnosis').value.trim(),
  };

  submit.disabled = true;
  try {
    const saved = await request(editId === null ? '/api/patients' : `/api/patients/${editId}`, {
      method: editId === null ? 'POST' : 'PUT',
      body: JSON.stringify(patient),
    });

    const index = state.patients.findIndex(row => row.id === saved.id);
    if (index === -1) state.patients.push(saved);
    else state.patients[index] = { ...state.patients[index], ...saved };
    rebuildTree();
    renderBST();
    renderPatients();
    updateNavCounts();
    fillBookingOptions();
    closeModal('patientModal');
    onSave?.(saved);
    toast(editId === null ? 'Đã lưu bệnh nhân và cập nhật cây BST.' : 'Đã cập nhật hồ sơ và cây BST.');
    await loadAll();
  } catch (error) {
    toast(error.message, 'error');
  } finally {
    submit.disabled = false;
  }
}
async function patientTableAction(e){const edit=e.target.closest('[data-patient-edit]'),del=e.target.closest('[data-patient-delete]');if(edit){const p=state.patients.find(x=>x.id===Number(edit.dataset.patientEdit));if(p)openPatientForm(p);}if(del){const id=Number(del.dataset.patientDelete);if(confirm(`Xóa hồ sơ ID ${id}? Lịch hẹn liên quan vẫn được giữ, nhưng liên kết mã bệnh nhân sẽ được bỏ.`)){try{await request(`/api/patients/${id}`,{method:'DELETE'});toast('Đã xóa hồ sơ bệnh nhân.');await loadAll();}catch(err){toast(err.message,'error');}}}}
async function saveAppointment(e){e.preventDefault();const a={patient_id:$('bookingPatient').value?Number($('bookingPatient').value):null,patient_name:$('bookingName').value.trim(),phone:$('bookingPhone').value.trim(),email:$('bookingEmail').value.trim(),department_id:Number($('bookingDepartment').value),doctor_id:Number($('bookingDoctor').value),branch:$('bookingBranch').value,visit_date:$('bookingDate').value,time_slot:$('bookingTime').value,reason:$('bookingReason').value.trim()};try{await request('/api/appointments',{method:'POST',body:JSON.stringify(a)});closeModal('appointmentModal');$('appointmentForm').reset();toast('Đã tiếp nhận yêu cầu đặt lịch · chờ xác nhận.');await loadAll();setView('appointments');}catch(err){toast(err.message,'error');}}
async function appointmentTableAction(e){const status=e.target.closest('[data-status]'),del=e.target.closest('[data-appointment-delete]');try{if(status){await request(`/api/appointments/${status.dataset.appointment}`,{method:'PATCH',body:JSON.stringify({status:status.dataset.status})});toast(`Đã cập nhật lịch hẹn: ${status.dataset.status}.`);await loadAll();}if(del){if(confirm('Xóa hẳn lịch hẹn này?')){await request(`/api/appointments/${del.dataset.appointmentDelete}`,{method:'DELETE'});toast('Đã xóa lịch hẹn.');await loadAll();}}}catch(err){toast(err.message,'error');}}
async function exportPatients(){try{const res=await fetch('/api/patients/export');if(!res.ok)throw new Error('Không thể xuất dữ liệu.');const blob=await res.blob(),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='patients.txt';a.click();URL.revokeObjectURL(url);toast('Đã tải patients.txt theo ID tăng dần.');}catch(e){toast(e.message,'error');}}
async function importPatients(e){const file=e.target.files?.[0];if(!file)return;try{const content=await file.text();if(!confirm('Nạp tệp này sẽ thay thế toàn bộ hồ sơ bệnh nhân hiện có. Bạn muốn tiếp tục?'))return;const result=await request('/api/patients/import',{method:'POST',body:JSON.stringify({content})});toast(`Đã nạp ${result.loaded} hồ sơ · bỏ qua ${result.skipped} dòng lỗi/trùng.`);await loadAll();}catch(err){toast(err.message,'error');}finally{e.target.value='';}}
async function resetDemo(){if(!confirm('Khôi phục 9 hồ sơ mẫu? Hồ sơ bệnh nhân, lịch hẹn, kết quả khám và dữ liệu thu phí hiện tại sẽ bị thay thế.'))return;try{await request('/api/demo/reset',{method:'POST'});toast('Đã khôi phục dữ liệu minh họa.');await loadAll();}catch(e){toast(e.message,'error');}}
function simulateReload() {
  if (showingSkewedTree) {
    rebuildTree();
    renderBST();
    showTraceEmpty('Đã trở về cây cân bằng.');
    return;
  }

  const sorted = state.tree.traverse('in');
  if (!sorted.length) {
    toast('Cây đang rỗng.', 'error');
    return;
  }
  const before = state.tree.height();
  const next = new BSTree();
  sorted.forEach(patient => next.insert(patient));
  state.tree = next;
  state.tracePath = [];
  state.predecessorId = null;
  showingSkewedTree = true;
  $('simulateReload').textContent = 'Về cây cân bằng';
  renderBST();
  const after = state.tree.height();
  const last = sorted[sorted.length - 1].id;
  resetTrace();
  traceLine('[Thí nghiệm] Nạp hồ sơ theo thứ tự ID tăng dần.', 'info');
  traceLine(`Chiều cao cây: ${before} → ${after}.`, 'warn');
  traceLine(`Tìm ID ${last}: thăm ${state.tree.searchTrace(last).path.length} nút.`, 'warn');
}
function animateTraversal(){const order=$('traversalSelect').value,rows=state.tree.traverse(order);if(!rows.length){toast('Cây đang rỗng.','error');return;}let i=0;state.tracePath=[];resetTrace();traceLine(`Bắt đầu duyệt ${order==='in'?'In-order (LNR)':order==='pre'?'Pre-order (NLR)':'Post-order (LRN)'}…`,'info');$('runTraversal').disabled=true;const step=()=>{if(i>=rows.length){$('runTraversal').disabled=false;renderTraversalTable(order);return;}state.tracePath=[rows[i].id];renderBST();traceLine(`Thăm nút ${i+1}: ID ${rows[i].id} · ${rows[i].name}`);i++;setTimeout(step,480);};step();}
async function start() {
  populateDate();
  renderBenchmark();
  bindEvents();
  showTraceEmpty();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') loadAll();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) loadAll();
  });
  await loadAll();
}
