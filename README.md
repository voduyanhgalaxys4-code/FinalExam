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

- Backend API: https://library-service-api-i422.onrender.com/api
- Website Admin: https://library-service-api-i422.onrender.com/website/
- Android APK (mở link trên điện thoại Android rồi bấm Install): [Tải Library Service APK](https://expo.dev/accounts/voduyanh/projects/mobile/builds/f9bf158c-696c-46b9-a1da-e94b3ac7e7a1)
- Expo EAS Build: [Xem thông tin build](https://expo.dev/accounts/voduyanh/projects/mobile/builds/f9bf158c-696c-46b9-a1da-e94b3ac7e7a1)
- Android Application ID: `com.voduyanh.mobile`

### 9.5. Kiểm thử trên thiết bị Android

APK build từ profile `preview` đã được cài và kiểm thử trên điện thoại Android thật:

- Đăng nhập bằng tài khoản Reader; tài khoản không phải Reader (ví dụ Admin) bị từ chối với thông báo "Ứng dụng chỉ dành cho tài khoản độc giả".
- Ngắt wifi rồi thao tác: ứng dụng hiện thông báo "Không thể kết nối đến máy chủ" và không bị thoát; bật lại mạng, tải lại thì dữ liệu hiển thị bình thường.
- Dữ liệu dùng chung với Website thông qua cùng Backend và MongoDB.

Ảnh chụp trên điện thoại Android:

![Mobile Android - Trang chủ](screenshots/22-mobile-android-home.png)
![Mobile Android - Mất kết nối mạng](screenshots/23-mobile-android-offline.png)

## 10. Tài khoản demo

Các tài khoản dùng để giảng viên kiểm tra hệ thống Library Service (mật khẩu thật không lưu công khai trên Git; lấy trong `backend/.env` hoặc tài liệu nộp bài riêng).

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Admin | `admin@library.local` | `<ADMIN_PASSWORD trong backend/.env>` |
| Reader | `reader@library.local` | `<READER_DEMO_PASSWORD>` |
| Reader 2 | `reader2@library.local` | `<READER2_DEMO_PASSWORD>` |

Lưu ý khi kiểm tra:

- Website Admin dùng tài khoản **Admin**. Ứng dụng Android chỉ dành cho **Reader**, nên đăng nhập bằng Admin trên Android sẽ bị từ chối.
- Backend chạy trên gói miễn phí của Render nên có thể "ngủ" khi không dùng. Lần truy cập đầu tiên có thể mất 30 đến 60 giây; hãy mở trước địa chỉ Backend API rồi chờ tải xong mới đăng nhập.

## 11. Phân quyền và bảo mật

### 11.1. Vai trò

| Vai trò | Quyền chính |
|---|---|
| `admin` | Toàn quyền: quản lý tài khoản, sách, bản sách, mượn trả, đặt trước, gia hạn, xem dashboard. |
| `librarian` | Quản lý sách, bản sách, mượn trả, đặt trước, gia hạn; xem danh sách tài khoản và dashboard. Không tạo, sửa, xóa tài khoản và không xóa sách. |
| `reader` | Xem và tìm kiếm sách; đặt trước và hủy đặt trước của mình; gửi yêu cầu gia hạn; chỉ xem phiếu mượn, đặt trước, gia hạn của chính mình. Không truy cập được dashboard. |

Website dành cho `admin` và `librarian`. Ứng dụng Android chỉ dành cho `reader`.

### 11.2. Bảo mật

- Mật khẩu được băm bằng bcryptjs, không lưu dạng văn bản thuần.
- Xác thực bằng JWT; mọi API trừ `POST /api/auth/login` đều yêu cầu token.
- Phân quyền theo vai trò ở máy chủ (`roleMiddleware`), trả mã 403 khi không đủ quyền.
- Kiểm tra quyền sở hữu dữ liệu: độc giả truy cập phiếu mượn, đặt trước, gia hạn của người khác sẽ bị từ chối (403).
- Kiểm tra dữ liệu đầu vào và ID hợp lệ, trả mã lỗi và thông báo phù hợp (400, 404, 409...).
- Từ khóa tìm kiếm sách được escape ký tự đặc biệt trước khi dùng trong truy vấn.
- Thông tin cấu hình (`.env`) không được đưa lên GitHub; có sẵn `backend/.env.example` và `mobile/.env.example`.
- Ứng dụng Android lưu token bằng `expo-secure-store`; Backend và Website được triển khai qua HTTPS.

## 12. Danh sách API

Tổng cộng 27 API (tính theo cặp phương thức và đường dẫn). Mô tả chi tiết dữ liệu request, response và mã lỗi xem trong [DOC.md](DOC.md). "Đăng nhập" nghĩa là chỉ cần có token hợp lệ.

| Phương thức | Đường dẫn | Chức năng | Quyền |
|---|---|---|---|
| POST | `/api/auth/login` | Đăng nhập | Công khai |
| GET | `/api/auth/me` | Thông tin tài khoản hiện tại | Đăng nhập |
| GET | `/api/users` | Danh sách tài khoản | admin, librarian |
| POST | `/api/users` | Tạo tài khoản | admin |
| GET | `/api/users/:id` | Xem tài khoản | admin, librarian |
| PUT | `/api/users/:id` | Sửa tài khoản | admin |
| DELETE | `/api/users/:id` | Xóa tài khoản | admin |
| GET | `/api/books` | Danh sách, tìm kiếm, lọc sách | Đăng nhập |
| POST | `/api/books` | Thêm sách | admin, librarian |
| GET | `/api/books/:id` | Xem chi tiết sách | Đăng nhập |
| PUT | `/api/books/:id` | Sửa sách | admin, librarian |
| DELETE | `/api/books/:id` | Xóa sách | admin |
| GET | `/api/book-copies` | Danh sách bản sách | Đăng nhập |
| POST | `/api/book-copies` | Thêm bản sách | admin, librarian |
| PUT | `/api/book-copies/:id` | Sửa bản sách | admin, librarian |
| DELETE | `/api/book-copies/:id` | Xóa bản sách (chặn nếu đang mượn/đặt trước) | admin |
| GET | `/api/borrow-records` | Danh sách phiếu mượn (độc giả chỉ thấy của mình; truyền `userId` khác trả `403`) | Đăng nhập |
| POST | `/api/borrow-records` | Tạo phiếu mượn | admin, librarian |
| GET | `/api/borrow-records/:id` | Xem phiếu mượn (độc giả chỉ xem của mình) | Đăng nhập |
| PUT | `/api/borrow-records/:id/return` | Trả sách | admin, librarian |
| GET | `/api/reservations` | Danh sách đặt trước (độc giả chỉ thấy của mình) | Đăng nhập |
| POST | `/api/reservations` | Đặt trước sách | reader |
| PUT | `/api/reservations/:id` | Hủy (độc giả) hoặc duyệt, từ chối, hoàn tất (nhân viên) | Đăng nhập |
| GET | `/api/renewals` | Danh sách yêu cầu gia hạn (độc giả chỉ thấy của mình) | Đăng nhập |
| POST | `/api/renewals` | Gửi yêu cầu gia hạn | reader |
| PUT | `/api/renewals/:id` | Duyệt hoặc từ chối gia hạn | admin, librarian |
| GET | `/api/dashboard` | Thống kê tổng hợp | admin, librarian |

## 13. Kịch bản nghiệm thu

Các bước dùng để trình diễn khi bảo vệ, với tài khoản ở mục 10 và dữ liệu trên Backend đã deploy.

| STT | Kịch bản | Cách thực hiện | Kết quả mong đợi |
|---|---|---|---|
| 1 | Đăng nhập trên website và Android | Website: đăng nhập Admin. Android: đăng nhập Reader. | Đăng nhập thành công, đúng quyền; Admin bị từ chối trên Android, Reader không vào được dashboard. |
| 2 | Thêm dữ liệu trên website | Website: thêm một cuốn sách mới. Android: tải lại danh sách sách. | Android hiển thị sách vừa thêm. |
| 3 | Sửa hoặc xóa dữ liệu trên Android | Android: đặt trước một cuốn sách rồi hủy đặt trước. Website: tải lại trang Đặt trước. | Website phản ánh trạng thái mới. |
| 4 | Gửi yêu cầu thiếu dữ liệu hoặc sai ID | Postman: gọi `POST /api/books` thiếu trường bắt buộc, và `GET /api/books/<ID sai>`. | API trả mã lỗi (400, 404) và thông báo phù hợp. |
| 5 | Truy cập dữ liệu của tài khoản khác | Postman: dùng token Reader 2 xem phiếu mượn hoặc đặt trước của Reader. | Backend từ chối (403) hoặc không trả dữ liệu của tài khoản khác. |
| 6 | Ngắt kết nối mạng trên Android | Android: tắt wifi và dữ liệu di động rồi tải lại màn hình. | Ứng dụng hiện thông báo "Không thể kết nối đến máy chủ", không bị thoát; bật lại mạng thì tải lại bình thường. |

Hình minh chứng liên quan: Postman Forbidden và Postman Ownership ở mục 9.3.
