# Library Service – Hệ thống quản lý thư viện

Bài tập dự án cuối môn: Website, ứng dụng Android và Backend REST API dùng chung (NodeJS – Express – MongoDB – React Native Expo).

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
- expo-secure-store (lưu token mã hóa trên Android)
- expo-notifications (thông báo cục bộ nhắc hạn trả sách)
- AsyncStorage (chỉ dùng khi chạy Expo Web)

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
- Nhận thông báo nhắc hạn trả sách (trước 1 ngày và đúng ngày hạn, lúc 8:00).
- Xem lịch sử mượn/trả.
- Gửi yêu cầu gia hạn.
- Xem thông tin cá nhân.

## 5. Cấu trúc dự án

```text
FinalExam/
├── backend/        # Node.js, Express, MongoDB (REST API)
├── website/        # Website quản trị (HTML, CSS, JavaScript)
├── mobile/         # Ứng dụng React Native (Expo)
├── screenshots/    # Ảnh minh chứng
├── DOC.md          # Thiết kế CSDL, API Contract
├── Library Service API.postman_collection.json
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

Sao chép `backend/.env.example` thành `backend/.env` rồi điền giá trị thật:

| Biến | Ý nghĩa |
|---|---|
| `MONGODB_URI` | Chuỗi kết nối MongoDB (bắt buộc) |
| `JWT_SECRET` | Khóa ký JWT (bắt buộc) |
| `PORT` | Cổng chạy, mặc định 5000 |
| `JWT_EXPIRES_IN` | Thời hạn token, mặc định `1d` |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Chỉ dùng cho `npm run seed:admin` |

Tạo tài khoản admin đầu tiên:

```bash
npm run seed:admin
```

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

Sao chép `mobile/.env.example` thành `mobile/.env` và chọn địa chỉ API phù hợp:

```env
EXPO_PUBLIC_API_URL=http://localhost:5000/api
```

Chạy trên trình duyệt (Expo Web):

```bash
npx expo start --web
```

Chạy trên Android thật hoặc máy ảo: đổi `EXPO_PUBLIC_API_URL` thành IP máy tính trong cùng mạng (ví dụ `http://192.168.1.10:5000/api`) hoặc địa chỉ Render, rồi:

```bash
npx expo start --android
```

> Lưu ý: thông báo nhắc hạn và lưu token mã hóa chỉ hoạt động trên Android/iOS, không hoạt động trên Expo Web.

### 7.5. Build APK

```bash
npm install -g eas-cli
eas login
eas build --platform android --profile preview
```

Profile `preview` và `production` trong `mobile/eas.json` đã cấu hình sẵn `EXPO_PUBLIC_API_URL` trỏ tới Render (file `mobile/.env` không được đẩy lên EAS vì nằm trong `.gitignore`).

Sau khi build xong, tải file APK từ đường dẫn EAS, cài lên thiết bị Android và đăng nhập bằng tài khoản Reader ở mục 10.

## 8. Kết nối hệ thống

Website và Mobile sử dụng chung REST API từ Backend Node.js/Express.js.

Backend kết nối MongoDB để lưu trữ và truy xuất dữ liệu.

Mobile không kết nối trực tiếp đến MongoDB mà gửi yêu cầu đến Backend thông qua REST API.

### 8.1. Sơ đồ kiến trúc hệ thống

```text
+----------------------+       +----------------------+
|   Website Admin      |       |   Mobile React Native|
|   HTML/CSS/JS        |       |   Expo               |
+----------+-----------+       +-----------+----------+
           |                               |
           |          REST API             |
           +---------------+---------------+
                           |
                           v
                +----------------------+
                |   Backend Node.js    |
                |   Express.js         |
                |   Routes / Middleware|
                |   Controllers         |
                |   Models (Mongoose)   |
                +----------+-----------+
                           |
                           v
                +----------------------+
                |      MongoDB         |
                |   library_service    |
                +----------------------+
```

## 9. Tài liệu và minh chứng

- Tài liệu phân tích và thiết kế: [DOC.md](DOC.md)
- Postman Collection: [Library Service API](Library%20Service%20API.postman_collection.json). Import vào Postman, điền biến `adminPassword`, đổi `baseUrl` nếu chạy local, rồi chạy bằng Collection Runner từ trên xuống.

### 9.1. Hình ảnh Website Admin

![Đăng nhập](screenshots/01-login.png)
![Dashboard](screenshots/02-dashboard.png)
![Quản lý sách](screenshots/03-books.png)
![Quản lý bản sao sách](screenshots/04-book-copies.png)
![Quản lý độc giả](screenshots/05-readers.png)
![Quản lý mượn trả](screenshots/06-borrow-records.png)
![Quản lý đặt trước](screenshots/07-reservations.png)
![Quản lý gia hạn](screenshots/08-renewals.png)

### 9.2. Hình ảnh Mobile React Native

![Mobile Login](screenshots/09-mobile-login.png)
![Mobile Home](screenshots/10-mobile-home.png)
![Mobile Books](screenshots/11-mobile-books.png)
![Book Detail](screenshots/12-mobile-book-detail.png)
![Mobile Reservations](screenshots/13-mobile-reservations.png)
![Mobile Borrows](screenshots/14-mobile-borrows.png)
![Mobile Profile](screenshots/15-mobile-profile.png)
![Mobile Renewal Approved](screenshots/21-mobile-renewal-approved.png)

### 9.3. Hình ảnh kiểm thử Postman

![Postman Login](screenshots/16-postman-login.png)
![Postman Books](screenshots/17-postman-books.png)
![Postman Dashboard](screenshots/18-postman-dashboard.png)
![Postman Forbidden](screenshots/19-postman-forbidden.png)
![Postman Ownership](screenshots/20-postman-ownership.png)


### 9.4. Triển khai

- Backend API: https://library-service-api-i422.onrender.com
- Website Admin: https://library-service-api-i422.onrender.com/website/
- Android APK (mở link trên điện thoại Android rồi bấm Install): [Tải Library Service APK](https://expo.dev/accounts/voduyanh/projects/mobile/builds/f9bf158c-696c-46b9-a1da-e94b3ac7e7a1)
- Expo EAS Build: [Xem thông tin build](https://expo.dev/accounts/voduyanh/projects/mobile/builds/f9bf158c-696c-46b9-a1da-e94b3ac7e7a1)
- Android Application ID: `com.voduyanh.mobile`

### 9.5. Kiểm thử trên thiết bị Android

APK build từ profile `preview` đã được cài và kiểm thử trên điện thoại Android thật:

- Đăng nhập bằng tài khoản Reader; tài khoản không phải Reader (ví dụ Admin) bị từ chối với thông báo "Ứng dụng chỉ dành cho tài khoản độc giả".
- Ngắt wifi rồi thao tác: ứng dụng hiện thông báo "Không thể kết nối đến máy chủ" và không bị thoát; bật lại mạng, tải lại thì dữ liệu hiển thị bình thường.
- Dữ liệu dùng chung với Website thông qua cùng Backend và MongoDB.

## 10. Tài khoản demo

Các tài khoản dùng để giảng viên kiểm tra hệ thống Library Service.

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Admin | `admin@library.local` | `01202787864a` |
| Reader | `reader@library.local` | `ReaderDemo@2026` |
| Reader 2 | `reader2@library.local` | `ReaderDemo2@2026` |

Lưu ý khi kiểm tra:

- Website Admin dùng tài khoản **Admin**. Ứng dụng Android chỉ dành cho **Reader**, nên đăng nhập bằng Admin trên Android sẽ bị từ chối.
- Backend chạy trên gói miễn phí của Render nên có thể "ngủ" khi không dùng. Lần truy cập đầu tiên có thể mất 30 đến 60 giây; hãy mở trước địa chỉ Backend API rồi chờ tải xong mới đăng nhập.
