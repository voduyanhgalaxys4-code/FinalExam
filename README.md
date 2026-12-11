# LIBRARY SERVICE – HỆ THỐNG QUẢN LÝ THƯ VIỆN

## 1. Thông tin sinh viên

- **Họ và tên:** Võ Duy Anh
- **Lớp:** CNTT18A
- **Mã số sinh viên:** CDCNTT18A04
- **Đề tài:** 26. Library Service – Thư viện

## 2. Giới thiệu

Library Service là ứng dụng quản lý thư viện, hỗ trợ quản lý sách, bản sách, độc giả, mượn/trả sách và đặt trước sách.

Hệ thống gồm Website dành cho nhân viên thư viện, ứng dụng Android dành cho độc giả và Backend dùng chung để xử lý dữ liệu.

## 3. Công nghệ sử dụng

### Backend
- NodeJS
- ExpressJS
- MongoDB
- Mongoose
- JWT
- bcrypt

### Website
- HTML
- CSS
- JavaScript
- Pug

### Android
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

### Android
- Đăng nhập độc giả.
- Xem và tìm kiếm sách.
- Xem chi tiết sách.
- Đặt trước sách.
- Xem sách đang mượn và hạn trả.
- Xem lịch sử mượn/trả.
- Gửi yêu cầu gia hạn.
- Xem thông tin cá nhân.

## 5. Cấu trúc dự án

```text
FinalExam/
├── backend/
├── mobile/
├── DOC.md
└── README.md
```

## 6. Cơ sở dữ liệu

Sử dụng MongoDB với các collection:

- users
- books
- bookCopies
- borrowRecords
- reservations
- renewalRequests

## 7. Cài đặt và chạy dự án

### Backend

```bash
cd backend
npm install
```

Tạo file `.env` để cấu hình kết nối MongoDB và JWT.

Sau khi hoàn thành Backend, chạy bằng:

```bash
npm run dev
```

### Android

```bash
cd mobile
npm install
npx expo start
```

Quét mã QR bằng Expo Go hoặc chạy theo hướng dẫn của Expo.

## 8. Kết nối hệ thống

Website và Android sử dụng REST API từ Backend NodeJS/ExpressJS.

Backend kết nối MongoDB để lưu trữ và truy xuất dữ liệu. Android không kết nối trực tiếp đến MongoDB.

## 9. Tài liệu và minh chứng

- Tài liệu phân tích và thiết kế: [DOC.md](DOC.md)
- Postman Collection: Sẽ bổ sung sau khi hoàn thành API.
- Hình ảnh minh chứng: Sẽ bổ sung sau khi kiểm thử.
- Website: Sẽ cập nhật sau khi triển khai.
- Backend API: Sẽ cập nhật sau khi triển khai.
- APK Android: Sẽ bổ sung sau khi build ứng dụng.

## 10. Tài khoản demo

Thông tin tài khoản demo sẽ được cập nhật sau khi hoàn thành chức năng đăng nhập và tạo dữ liệu mẫu.