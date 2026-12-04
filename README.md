# An Tâm Medical — INS3050 Hospital BSTree Portal

Bản mô phỏng học thuật gồm giao diện quản lý bệnh nhân, tiếp nhận lịch hẹn, kho dữ liệu SQLite và khu vực minh họa Binary Search Tree theo báo cáo INS3050 Topic 12.

## Yêu cầu

- Node.js 22.5 trở lên (ứng dụng dùng `node:sqlite` có sẵn, không cần `npm install`).

## Chạy trên Windows

1. Giải nén thư mục dự án.
2. Cài Node.js nếu máy chưa có.
3. Nhấp đúp `start.bat`.
4. Mở `http://127.0.0.1:3000`.

Hoặc mở terminal tại thư mục dự án và chạy:

```bash
node server.mjs
```

Ứng dụng tự tạo `data/hospital.sqlite` khi chạy lần đầu và nạp 9 bản ghi mẫu theo thứ tự trong báo cáo. Dữ liệu được lưu trên máy đang chạy server, không mất khi đóng trình duyệt.

## Triển khai Render và Vercel

- **Render:** Tạo Node Web Service từ repository, dùng Node 24, Build Command `npm install`, Start Command `npm start`, biến `HOST=0.0.0.0` và Health Check Path `/api/health`. Đặt `GROQ_API_KEY` trong phần biến môi trường của Render nếu dùng chatbot.
- **Vercel:** Nhập cùng repository và đặt `RENDER_BACKEND_URL` bằng địa chỉ HTTPS của dịch vụ Render, ví dụ `https://ten-dich-vu.onrender.com`. Cấu hình `vercel.ts` phục vụ thư mục `public` và chuyển các đường dẫn `/api/` về Render.
- **Lưu SQLite:** Render Free dùng ổ đĩa tạm. Để giữ thay đổi sau khi triển khai lại hoặc khởi động lại, gắn ổ đĩa bền vững trên gói hỗ trợ và đặt `HOSPITAL_DB_PATH` bên dưới điểm gắn, ví dụ `/var/data/hospital.sqlite`.

## Chức năng

- Chatbot An Tâm hướng dẫn cách sử dụng cổng. Máy chủ đọc `GROQ_API_KEY` từ biến môi trường hoặc tệp `.env` ở thư mục gốc. Khởi động lại máy chủ sau khi đổi cấu hình. Tin nhắn được gửi đến Groq.

- Thêm, sửa, xóa, tìm kiếm hồ sơ bệnh nhân; kiểm tra ID duy nhất, tuổi, giới tính và các trường bắt buộc.
- Đăng ký lịch khám trực tuyến mô phỏng; quản lý trạng thái chờ xác nhận, đã xác nhận, đã khám và đã hủy.
- Kiểm tra trùng lịch bác sĩ. Từ lịch đã xác nhận, chọn **Tiếp nhận** và liên kết hồ sơ bệnh nhân. Mở **Khám và thu phí** để ghi chẩn đoán, hướng xử trí, phí khám, xác nhận đã thu tiền và tra cứu lịch sử theo tên hoặc mã bệnh nhân.
- Phí được lưu bằng đồng Việt Nam. Thao tác thu phí ghi nhận một lần cho mỗi lượt khám. Khi đã phát sinh lượt khám, hồ sơ liên quan được bảo vệ khỏi thao tác xóa và chức năng thay thế toàn bộ hồ sơ bằng tệp được khóa. Khôi phục dữ liệu mẫu sẽ xóa cả dữ liệu lượt khám và thu phí sau khi người dùng xác nhận.
- Danh mục chuyên khoa, bác sĩ mẫu và hai cơ sở minh họa.
- Xuất/nạp `patients.txt` theo dạng `id|name|age|gender|diagnosis`, sắp xếp tăng dần theo ID. Khi nạp, lỗi định dạng hoặc ID trùng được bỏ qua; nếu toàn bộ dòng lỗi, dữ liệu hiện tại được giữ nguyên.
- Dashboard có thống kê hoạt động, lịch hẹn sắp tới và bộ lọc danh sách.
- Khu vực BST có duyệt In-order/Pre-order/Post-order, tìm kiếm kèm trace, xóa bằng predecessor, xem cây xoay 90°, thống kê tuổi và mô phỏng suy biến khi nạp danh sách In-order.
- Benchmark n = 7, 31, 127, 511 theo các số liệu trong báo cáo.

## Lưu ý

Tên “An Tâm Medical” và hình minh họa là nhận diện giả lập. Đây không phải website của Bệnh viện Tâm Anh và không tích hợp hệ thống của bệnh viện. Dữ liệu bác sĩ, lịch hẹn và bệnh nhân đều là dữ liệu minh họa; không nhập thông tin y tế thật. Bản này chưa có tài khoản đăng nhập, phân quyền, mã hóa dữ liệu hay triển khai mạng công cộng.
