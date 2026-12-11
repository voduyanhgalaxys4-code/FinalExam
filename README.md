# LIBRARY SERVICE – HỆ THỐNG QUẢN LÝ THƯ VIỆN

## 1. Thông tin sinh viên

- **Họ và tên:** Võ Duy Anh
- **Lớp:** CNTT18A
- **Mã số sinh viên:** CDCNTT18A04
- **Đề tài:** 26. Library Service – Thư viện

## 2. Giới thiệu

Library Service là hệ thống quản lý thư viện, hỗ trợ quản lý sách, bản sách, độc giả, mượn/trả sách, đặt trước sách và gia hạn sách.

Hệ thống gồm Website dành cho nhân viên thư viện, ứng dụng React Native dành cho độc giả và Backend REST API dùng chung để xử lý dữ liệu.

## 3. Công nghệ sử dụng

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcryptjs

### Website
- HTML
- CSS
- JavaScript

### Mobile
- React Native
- Expo
- React Navigation
- AsyncStorage

## 4. Chức năng chính

### Website
- Đăng nhập và phân quyền.
- Dashboard thống kê thư viện.
- Quản lý sách và bản sách.
- Quản lý độc giả.
- Quản lý mượn và trả sách.
- Quản lý đặt trước sách.
- Xử lý yêu cầu gia hạn.

### Mobile
- Đăng nhập độc giả.
- Xem và tìm kiếm sách.
- Xem chi tiết sách.
- Đặt trước và theo dõi trạng thái đặt trước.
- Xem sách đang mượn và hạn trả.
- Xem lịch sử mượn/trả.
- Gửi yêu cầu gia hạn.
- Xem thông tin cá nhân.

## 5. Cấu trúc dự án

```text
FinalExam/
├── backend/
├── website/
├── mobile/
├── DOC.md
├── README.md
└── .gitignore
```

## 6. Cơ sở dữ liệu

Sử dụng MongoDB với các collection chính:

- users
- books
- bookCopies
- borrowRecords
- reservations
- renewalRequests

## 7. Cài đặt và chạy dự án

### 7.1. Yêu cầu

- Node.js và npm
- MongoDB
- Git
- Trình duyệt web

### 7.2. Cấu hình Backend

Mở Terminal tại thư mục dự án:

```bash
cd backend
npm install
```

Tạo file `.env` trong thư mục `backend` và cấu hình các biến môi trường cần thiết, bao gồm cổng chạy, chuỗi kết nối MongoDB và JWT secret.

Khởi động Backend:

```bash
npm run dev
```

Backend mặc định chạy tại:

```text
http://localhost:5000
```

### 7.3. Chạy Website

Website được phục vụ trực tiếp từ Backend Express.

Sau khi Backend khởi động, mở trình duyệt:

```text
http://localhost:5000/website/
```

### 7.4. Chạy Mobile

Mở Terminal mới:

```bash
cd mobile
npm install
```

Tạo file `.env` trong thư mục `mobile`:

```env
EXPO_PUBLIC_API_URL=http://localhost:5000/api
```

Khởi động Expo:

```bash
npx expo start --web
```

Mở địa chỉ Expo Web được hiển thị trong Terminal để sử dụng ứng dụng trên trình duyệt.

## 8. Kết nối hệ thống

Website và Mobile sử dụng chung REST API từ Backend Node.js/Express.js.

Backend kết nối MongoDB để lưu trữ và truy xuất dữ liệu.

Mobile không kết nối trực tiếp đến MongoDB mà gửi yêu cầu đến Backend thông qua REST API.

## 9. Tài liệu và minh chứng

- Tài liệu phân tích và thiết kế: [DOC.md](DOC.md)
- Postman Collection: Chưa bổ sung.
- Hình ảnh minh chứng: Chưa bổ sung.
- Website triển khai: Chưa triển khai.
- Backend API triển khai: Chưa triển khai.
- APK Android: Chưa build.

## 10. Tài khoản demo

Sử dụng tài khoản demo được cấu hình trong cơ sở dữ liệu để kiểm thử các chức năng đăng nhập và phân quyền.

Không công khai mật khẩu hoặc JWT secret trong repository.
