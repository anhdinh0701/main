const english = new Map(`
An Tâm Medical · Cổng quản lý bệnh viện|An Tâm Medical · Hospital Portal
Ngôn ngữ|Language
Nền|Theme
Sáng|Light
Tối|Dark
HỆ THỐNG QUẢN LÝ Y TẾ|HOSPITAL MANAGEMENT
Không gian làm việc|Workspace
Tổng quan|Overview
Hồ sơ bệnh nhân|Patient records
HỒ SƠ BỆNH NHÂN|PATIENT RECORDS
Lịch hẹn khám|Appointments
Khám và thu phí|Visits and billing
CÔNG CỤ HỌC THUẬT|LEARNING TOOLS
Cấu trúc cây BST|Binary search tree
Phân tích hiệu năng|Performance analysis
Chatbot An Tâm|An Tâm Chatbot
Quản trị viên|Administrator
Điều hành hệ thống|System administration
Hôm nay|Today
Làm mới dữ liệu|Refresh data
TRUNG TÂM ĐIỀU HÀNH Y TẾ|HOSPITAL OPERATIONS
Chăm sóc tận tâm,|Compassionate care,
vận hành thông minh.|smarter operations.
Quản lý hồ sơ, lịch hẹn và quy trình thăm khám trên một không gian thống nhất.|Manage records, appointments and visits in one workspace.
＋ Đặt lịch khám|＋ Book appointment
Quản lý hồ sơ|Manage records
Mô phỏng học thuật INS3050 · dữ liệu giả|INS3050 educational demo · sample data
BÁO CÁO HÔM NAY|TODAY'S REPORT
Hoạt động bệnh viện|Hospital activity
Cập nhật dữ liệu|Refresh data
Tổng hồ sơ bệnh nhân|Total patient records
Được lưu trong kho dữ liệu|Stored in the database
Lịch hẹn hôm nay|Today's appointments
Lịch khám không bị hủy|Active appointments
Chờ xác nhận|Pending confirmation
Cần được tiếp nhận|Awaiting intake
Đã khám hôm nay|Completed today
Hoàn tất trong ngày|Visits completed today
LỊCH TRÌNH|SCHEDULE
Lịch hẹn sắp tới|Upcoming appointments
Xem tất cả|See all
CHĂM SÓC CHUYÊN SÂU|SPECIALTY CARE
Chuyên khoa|Specialty
Kho dữ liệu đang hoạt động|Database is online
Dữ liệu được lưu cục bộ trong SQLite trên máy chủ demo này.|Data is stored locally in SQLite on this demo server.
Đã kết nối|Connected
QUẢN LÝ HỒ SƠ|RECORD MANAGEMENT
Tìm kiếm, cập nhật và lưu hồ sơ vào kho dữ liệu SQLite.|Find, update and save patient records in SQLite.
＋ Thêm bệnh nhân|＋ Add patient
Danh sách hồ sơ|Patient list
Đang tải…|Loading…
↓ Xuất patients.txt|↓ Export patients.txt
↑ Nạp tệp|↑ Import file
MÃ BỆNH NHÂN|PATIENT ID
HỌ VÀ TÊN|FULL NAME
TUỔI|AGE
GIỚI TÍNH|GENDER
CHẨN ĐOÁN|DIAGNOSIS
THAO TÁC|ACTIONS
Danh sách dùng thứ tự chèn ban đầu để tái tạo BST|Records are listed in their original insertion order.
TIẾP NHẬN & ĐIỀU PHỐI|INTAKE AND SCHEDULING
Tiếp nhận đăng ký khám trực tuyến và cập nhật trạng thái lịch hẹn.|Manage online bookings and appointment status.
Danh sách lịch hẹn|Appointment list
Tất cả trạng thái|All statuses
Đã xác nhận|Confirmed
Đã khám|Completed
Đã hủy|Canceled
NGÀY / GIỜ|DATE / TIME
BỆNH NHÂN|PATIENT
CHUYÊN KHOA|SPECIALTY
BÁC SĨ|DOCTOR
CƠ SỞ|LOCATION
TRẠNG THÁI|STATUS
Tiếp nhận lịch đã xác nhận, lưu kết quả khám và ghi nhận thu phí.|Check in confirmed appointments, record outcomes and collect fees.
Chờ tiếp nhận|Awaiting check-in
Lịch khám|Appointment
Bệnh nhân|Patient
Bác sĩ / Cơ sở|Doctor / Location
Thao tác|Actions
Lượt khám và lịch sử|Visit history
Mã khám|Visit code
Kết quả|Outcome
Phí khám|Visit fee
Trạng thái|Status
Cây được cân bằng tự động theo mã bệnh nhân.|The tree balances automatically by patient ID.
↺ Khôi phục 9 hồ sơ mẫu|↺ Restore 9 sample records
Mô phỏng cây lệch|Simulate an unbalanced tree
Về cây cân bằng|Return to balanced tree
Cây bệnh nhân|Patient tree
Sơ đồ cây|Tree diagram
Xoay 90°|Rotate 90°
Nút gốc|Root node
Đường tìm kiếm|Search path
Nút tiền nhiệm|Predecessor node
Tính chất: cây trái < nút < cây phải|Property: left subtree < node < right subtree
Thao tác BST|BST operations
Tìm kiếm theo mã bệnh nhân|Search by patient ID
Tìm|Search
Thử tìm ID 130|Find sample ID 130
Thử xóa nút 205|Try deleting node 205
Mô phỏng thứ tự duyệt|Traversal simulation
▶ Chạy|▶ Run
Chạy tìm kiếm hoặc duyệt cây để xem dấu vết.|Run a search or traversal to see its trace.
Thống kê cây|Tree statistics
THỜI GIAN THỰC|LIVE
Số nút|Nodes
Tuổi trung bình|Average age
Trẻ tuổi nhất|Youngest patient
Lớn tuổi nhất|Oldest patient
Nếu trùng tuổi, In-order ưu tiên bệnh nhân có ID nhỏ hơn.|For equal ages, in-order traversal favors the lower patient ID.
Kết quả duyệt cây|Traversal results
In-order · ID tăng dần|In-order · ascending ID
Pre-order · nút gốc trước|Pre-order · root first
Post-order · nút con trước|Post-order · children first
THỨ TỰ|ORDER
MÃ|ID
CHƯƠNG 3 & 6 · BÁO CÁO INS3050|CHAPTERS 3 & 6 · INS3050 REPORT
Số liệu benchmark được chép theo kết quả thực nghiệm trong báo cáo.|Benchmarks are from the experiments in the report.
Cây cân bằng · n=511|Balanced tree · n=511
Nút trung bình mỗi lần tìm|Average nodes per search
Thứ tự ngẫu nhiên · n=511|Random order · n=511
Nạp In-order · n=511|In-order insertion · n=511
Số nút trung bình đã thăm|Average nodes visited
Theo kích thước bộ dữ liệu và thứ tự chèn|By dataset size and insertion order
Thí nghiệm đếm số nút đã thăm, không đo thời gian chạy thực tế.|The experiment counts node visits.
Độ phức tạp thuật toán|Algorithm complexity
Trường hợp cân bằng so với cây lệch|Balanced and unbalanced cases
Cân bằng|Balanced
Cây lệch|Unbalanced
Ngẫu nhiên|Random
Nạp In-order|In-order insertion
Tìm kiếm / Thêm / Xóa|Search / Insert / Delete
Duyệt In/Pre/Post-order|In/Pre/Post-order traversal
Thống kê tuổi|Age statistics
Nạp tệp đã sắp xếp|Import sorted file
Nạp lại danh sách ID tăng dần vào BST thường sẽ tạo cây lệch phải. Nút “Mô phỏng lưu & nạp lại” giúp quan sát trực tiếp sự suy giảm này.|Inserting IDs in ascending order produces a right-skewed tree. Use the simulation to see the effect.
AN TÂM MEDICAL · MÔ PHỎNG HỌC THUẬT|AN TÂM MEDICAL · EDUCATIONAL DEMO
Dữ liệu được lưu cục bộ trên máy chạy ứng dụng · Không nhập dữ liệu bệnh nhân thật|Data is stored locally · Keep real patient information out of the demo
INS3050 · Cấu trúc dữ liệu & Giải thuật|INS3050 · Data Structures & Algorithms
Thêm hồ sơ|Add record
Thêm hồ sơ bệnh nhân|Add patient record
Cập nhật hồ sơ bệnh nhân|Update patient record
Mã bệnh nhân|Patient ID
Tuổi|Age
Họ và tên|Full name
Giới tính|Gender
Nam|Male
Nữ|Female
Khác|Other
Chẩn đoán|Diagnosis
ID là khóa BST và không thể thay đổi khi cập nhật. Ký tự “\x7c” được dành riêng cho tệp xuất.|The patient ID is the BST key and stays fixed. The pipe character is reserved for exports.
Hủy|Cancel
Lưu hồ sơ|Save record
Lưu thay đổi|Save changes
ĐĂNG KÝ KHÁM TRỰC TUYẾN|ONLINE APPOINTMENT BOOKING
Đặt lịch khám|Book an appointment
Họ và tên bệnh nhân|Patient full name
Số điện thoại|Phone number
Email (không bắt buộc)|Email (optional)
Mã bệnh nhân (nếu đã có)|Patient ID (if available)
Bệnh nhân mới / chưa có mã|New patient / no ID
Cơ sở|Location
Cơ sở Hà Nội|Hanoi location
Cơ sở TP. Hồ Chí Minh|Ho Chi Minh City location
Bác sĩ|Doctor
Ngày khám|Appointment date
Khung giờ|Time slot
Nội dung cần tư vấn|Reason for visit
Đăng ký sẽ được lưu ở trạng thái “Chờ xác nhận”. Đây là cổng mô phỏng, không gửi thông tin đến bệnh viện thật.|Bookings are saved as pending confirmation in this demo portal.
Gửi yêu cầu đặt lịch|Submit booking
Chào bạn! Bạn muốn hỏi về đặt lịch, mã khám hay cách sử dụng cổng bệnh viện?|Hello! Ask about bookings, visit codes or how to use the portal.
Tin nhắn được gửi tới Groq. Chỉ nhập câu hỏi về cách dùng cổng và tránh thông tin bệnh nhân.|Messages go to Groq. Ask about the portal and keep patient information out of your messages.
Tin nhắn|Message
Gửi|Send
Đóng|Close
Lưu|Save
Sửa|Edit
Xóa|Delete
Xác nhận|Confirm
Tiếp nhận|Check in
Tiếp nhận bệnh nhân|Patient check-in
Đã tiếp nhận|Checked in
Ghi kết quả|Record outcome
Ghi kết quả khám|Record visit outcome
Hướng xử trí|Care plan
Phí khám (đồng)|Visit fee (VND)
Ghi nhận thu phí|Record payment
Đã thu phí|Paid
Chờ thu phí|Awaiting payment
Hồ sơ trùng tên|Records matching this name
Chọn mã bệnh nhân|Select patient ID
Tạo hồ sơ mới|Create patient record
Chưa tìm thấy hồ sơ có cùng tên với lịch hẹn.|No patient record matches the appointment name.
Chưa có lịch hẹn chờ tiếp nhận.|No appointments awaiting check-in.
Không có lượt khám phù hợp.|No matching visits.
Chưa có lịch hẹn sắp tới.|No upcoming appointments.
Không tìm thấy hồ sơ phù hợp.|No matching patient records.
Chưa có lịch hẹn phù hợp.|No matching appointments.
Nhập mã bệnh nhân|Enter patient ID
Nhập họ tên|Enter full name
Tên, mã bệnh nhân hoặc mã khám|Name, patient ID or visit code
Tìm theo tên, mã bệnh nhân hoặc mã khám|Search by name, patient ID or visit code
Mô tả ngắn lý do đặt lịch|Briefly describe the reason for booking
Tìm mã, tên hoặc chẩn đoán|Search by ID, name or diagnosis
Tìm tên, số điện thoại, chuyên khoa|Search by name, phone or specialty
An Tâm Medical - Trang tổng quan|An Tâm Medical - Overview
Điều hướng chính|Main navigation
Mở menu|Open menu
Đóng chatbot|Close chatbot
Đang gửi tới Groq…|Sending to Groq…
Cây đã cân bằng sau khi tiếp nhận bệnh nhân.|Tree balanced after patient check-in.
Đã trở về cây cân bằng.|Returned to the balanced tree.
Cây đang rỗng.|The tree is empty.
Đã lưu bệnh nhân và cập nhật cây BST.|Patient saved and BST updated.
Đã cập nhật hồ sơ và cây BST.|Record and BST updated.
Đã tiếp nhận yêu cầu đặt lịch · chờ xác nhận.|Booking received · awaiting confirmation.
`.trim().split('\n').map(line => line.replace('“|”', '“PIPE”').split('|').map(part => part.replace('“PIPE”', '“|”'))));

let portalLanguage = 'vi';
const translatedNodes = new WeakMap();
const translatedAttributes = new WeakMap();
const languageSelect = document.getElementById('languageSelect');
const themeSelect = document.getElementById('themeSelect');

function setting(key, value) {
  try {
    if (value === undefined) return localStorage.getItem(key);
    localStorage.setItem(key, value);
  } catch {
    // Display settings still apply when browser storage is unavailable.
  }
}

function translatePortalText(text) {
  const value = text.trim();
  if (portalLanguage !== 'en') return text;
  const translated = english.get(value) ??
    value.replace(/^(\d+) hồ sơ phù hợp · (\d+) tổng cộng$/, '$1 matching records · $2 total')
      .replace(/^Đang hiển thị (\d+) hồ sơ$/, 'Showing $1 records')
      .replace(/^(\d+) lịch hẹn$/, '$1 appointments')
      .replace(/^(\d+) khoa$/, '$1 specialties')
      .replace(/^Chiều cao(?=:| —)/, 'Height')
      .replace(/^(\d+) nút · cây sắp xếp theo mã bệnh nhân$/, '$1 nodes · ordered by patient ID')
      .replace(/^Dãy ID:/, 'IDs:')
      .replace(/(\d+(?:\.\d+)?) tuổi\b/u, '$1 years old')
      .replace(/^Đã tiếp nhận bệnh nhân\. Mã khám (K-\d+)\.$/, 'Patient checked in. Visit code $1.')
      .replace(/^Xác nhận đã thu (.+)\.$/, 'Confirm collection of $1.')
      .replace(/^Mã khám gần nhất:/, 'Latest visit code:');
  return text.replace(value, () => translated);
}

function translateTextNode(node) {
  if (!node.parentElement || node.parentElement.closest('script, style, #chatLog > div')) return;
  const previous = translatedNodes.get(node);
  const original = previous?.output === node.data ? previous.original : node.data;
  const output = translatePortalText(original);
  if (node.parentElement.matches('option:not([value])') && output !== original) {
    node.parentElement.value = original.trim();
  }
  translatedNodes.set(node, { original, output });
  if (node.data !== output) node.data = output;
}

function translateElement(element) {
  if (element.nodeType === Node.TEXT_NODE) return translateTextNode(element);
  if (element.nodeType !== Node.ELEMENT_NODE) return;
  const attributes = [element, ...element.querySelectorAll('[title], [placeholder], [aria-label]')];
  for (const target of attributes) {
    const originals = translatedAttributes.get(target) || {};
    for (const attr of ['title', 'placeholder', 'aria-label']) {
      if (!target.hasAttribute(attr)) continue;
      const value = target.getAttribute(attr);
      const original = originals[attr]?.output === value ? originals[attr].original : value;
      const output = translatePortalText(original);
      originals[attr] = { original, output };
      if (output !== value) target.setAttribute(attr, output);
    }
    translatedAttributes.set(target, originals);
  }
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) translateTextNode(walker.currentNode);
}

function applyLanguage(value) {
  portalLanguage = value === 'en' ? 'en' : 'vi';
  document.documentElement.lang = portalLanguage;
  languageSelect.value = portalLanguage;
  translateElement(document.documentElement);
  if (typeof populateDate === 'function') populateDate();
  setting('hospital-language', portalLanguage);
}

function applyTheme(value) {
  const theme = value === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
  themeSelect.value = theme;
  setting('hospital-theme', theme);
}

applyLanguage(setting('hospital-language'));
applyTheme(setting('hospital-theme'));
languageSelect.addEventListener('change', () => applyLanguage(languageSelect.value));
themeSelect.addEventListener('change', () => applyTheme(themeSelect.value));

new MutationObserver(records => {
  for (const record of records) {
    if (record.type === 'characterData') translateTextNode(record.target);
    else for (const node of record.addedNodes) translateElement(node);
  }
}).observe(document.documentElement, { subtree: true, childList: true, characterData: true });
