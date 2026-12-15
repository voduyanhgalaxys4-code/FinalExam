# DOC.md – TÀI LIỆU DỰ ÁN LIBRARY SERVICE

## 1. Thông tin sinh viên

- Họ và tên: Võ Duy Anh
- Lớp: CNTT18A
- Mã sinh viên: CDCNTT18A04
- Tên dự án: Library Service – Hệ thống quản lý thư viện

## 2. Giới thiệu dự án

Library Service là hệ thống quản lý thư viện gồm ba thành phần:

- Backend: cung cấp REST API và xử lý nghiệp vụ.
- Website: giao diện quản lý dành cho Admin và Librarian.
- Mobile: ứng dụng React Native dành cho Reader.

Các thành phần sử dụng chung một Backend và cơ sở dữ liệu MongoDB.

### Mục tiêu

- Quản lý sách và các bản sao sách.
- Quản lý người dùng và phân quyền.
- Theo dõi quá trình mượn và trả sách.
- Quản lý yêu cầu đặt trước sách.
- Quản lý yêu cầu gia hạn thời hạn mượn.
- Cho phép người đọc tra cứu và theo dõi thông tin trên Mobile.

## 3. Công nghệ sử dụng

| Thành phần | Công nghệ |
|---|---|
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Website | HTML, CSS, JavaScript |
| Mobile | React Native, Expo |
| Navigation | React Navigation |
| Lưu phiên đăng nhập | expo-secure-store (Android/iOS), AsyncStorage (Expo Web) |
| Tính năng thiết bị | expo-notifications (thông báo cục bộ nhắc hạn trả sách) |
| Quản lý mã nguồn | Git, GitHub |

## 4. Đối tượng sử dụng và phân quyền

Hệ thống có ba vai trò:

| Vai trò | Quyền hạn |
|---|---|
| Admin | Quản lý người dùng, sách, bản sao sách và các nghiệp vụ thư viện |
| Librarian | Quản lý sách, bản sao, mượn trả, đặt trước và gia hạn |
| Reader | Tra cứu sách, đặt trước, xem lịch sử mượn và gửi yêu cầu gia hạn |

### Phân quyền theo chức năng

- Sách: cả ba vai trò được xem; Admin và Librarian được thêm, sửa; Admin được xóa.
- Bản sao sách: cả ba vai trò được xem; Admin và Librarian được thêm, sửa; Admin được xóa (chặn xóa khi bản sao đang mượn hoặc đặt trước).
- Phiếu mượn: người đọc chỉ xem dữ liệu của mình; nhân viên thư viện quản lý mượn và trả.
- Đặt trước: Reader gửi và hủy yêu cầu của mình; nhân viên xử lý yêu cầu.
- Gia hạn: Reader gửi yêu cầu; Admin và Librarian phê duyệt hoặc từ chối.
- Dashboard: Admin và Librarian.
- Người dùng: Admin quản lý; Admin và Librarian được xem danh sách, chi tiết theo quyền.

## 5. Chức năng hệ thống

### 5.1. Website quản lý thư viện

Website có các trang:

| Trang | Chức năng |
|---|---|
| Đăng nhập | Xác thực tài khoản nhân viên |
| Dashboard | Hiển thị thông tin tổng quan |
| Quản lý sách | Xem, thêm, sửa, xóa sách theo quyền |
| Quản lý bản sao | Theo dõi mã bản sao và trạng thái |
| Quản lý độc giả | Xem và quản lý thông tin người dùng theo quyền |
| Quản lý mượn trả | Theo dõi phiếu mượn và xử lý trả sách |
| Quản lý đặt trước | Xử lý yêu cầu đặt trước |
| Quản lý gia hạn | Phê duyệt hoặc từ chối yêu cầu gia hạn |

Giao diện sử dụng HTML, CSS và JavaScript, có thiết kế tối màu kết hợp màu vàng và hỗ trợ bố cục responsive.

### 5.2. Ứng dụng Mobile

Ứng dụng được xây dựng bằng React Native và Expo.

Các màn hình:

| Màn hình | Chức năng |
|---|---|
| LoginScreen | Đăng nhập tài khoản Reader |
| HomeScreen | Trang chủ |
| BooksScreen | Danh sách và tìm kiếm sách |
| BookDetailScreen | Chi tiết sách và đặt trước |
| MyBorrowsScreen | Theo dõi sách đang mượn và lịch sử mượn |
| MyReservationsScreen | Theo dõi và hủy yêu cầu đặt trước |
| ProfileScreen | Xem thông tin tài khoản |

Các thành phần dùng chung:

- CustomButton: nút thao tác.
- CustomInput: ô nhập dữ liệu.
- AuthContext: quản lý trạng thái đăng nhập.
- AppNavigator: điều hướng giữa các màn hình.
- api.js: giao tiếp với Backend.
- theme.js: cấu hình giao diện.

Ứng dụng lưu phiên đăng nhập và JWT bằng expo-secure-store (mã hóa bằng Android Keystore). Khi chạy Expo Web, do SecureStore không hỗ trợ nên dùng AsyncStorage. Khi mất kết nối mạng, lớp `apiRequest` trả thông báo tiếng Việt thay vì lỗi hệ thống. Ứng dụng đặt thông báo cục bộ nhắc hạn trả sách lúc 8:00 trước hạn 1 ngày và đúng ngày hạn cho các phiếu đang mượn.

Mobile đã được chạy và kiểm thử trên Expo Web. Ứng dụng Android đã được build thành công bằng Expo EAS với định dạng APK, profile preview, Android Application ID `com.voduyanh.mobile`. APK đã được cài đặt và kiểm thử trên thiết bị Android thật, bao gồm đăng nhập tài khoản Reader và kiểm tra khả năng xử lý khi mất kết nối mạng.

## 6. Quy trình nghiệp vụ

### 6.1. Đăng nhập

1. Người dùng nhập email và mật khẩu.
2. Website hoặc Mobile gửi thông tin đến API đăng nhập.
3. Backend kiểm tra tài khoản và mật khẩu.
4. Backend trả về JWT và thông tin người dùng.
5. Ứng dụng lưu thông tin phiên đăng nhập và sử dụng JWT khi gọi API.

### 6.2. Quản lý sách

1. Nhân viên thêm thông tin sách.
2. Backend lưu thông tin vào MongoDB.
3. Nhân viên tạo các bản sao sách với mã bản sao riêng.
4. Hệ thống cập nhật trạng thái bản sao theo nghiệp vụ.

### 6.3. Đặt trước sách

1. Reader tìm kiếm sách trên Mobile.
2. Reader gửi yêu cầu đặt trước.
3. Backend kiểm tra điều kiện đặt trước.
4. Yêu cầu được lưu với trạng thái phù hợp.
5. Reader theo dõi hoặc hủy yêu cầu của mình.
6. Nhân viên xử lý yêu cầu.
7. Khi yêu cầu được hoàn tất và sách được giao, hệ thống tạo phiếu mượn.

Đặt trước và mượn sách là hai nghiệp vụ riêng biệt.

### 6.4. Mượn và trả sách

1. Nhân viên thực hiện nghiệp vụ mượn sách.
2. Backend tạo phiếu mượn và cập nhật trạng thái bản sao.
3. Reader theo dõi ngày mượn và hạn trả.
4. Khi trả sách, nhân viên cập nhật phiếu mượn.
5. Backend cập nhật ngày trả, trạng thái phiếu và trạng thái bản sao.

### 6.5. Gia hạn sách

1. Reader chọn phiếu mượn và gửi ngày trả mới đề xuất.
2. Backend lưu yêu cầu gia hạn.
3. Nhân viên xem và xử lý yêu cầu.
4. Nếu được duyệt, hạn trả của phiếu mượn được cập nhật.
5. Nếu bị từ chối, hạn trả hiện tại được giữ nguyên.

## 7. Thiết kế cơ sở dữ liệu MongoDB

Tên database: `library_service`

Hệ thống có 6 collection tương ứng với 6 Mongoose Model.

### 7.1. Collection users – Người dùng

Model: `User.js`

| Trường | Kiểu dữ liệu | Mô tả |
|---|---|---|
| name | String | Họ tên, bắt buộc |
| email | String | Email, duy nhất, bắt buộc |
| password | String | Mật khẩu đã được xử lý bảo mật |
| role | String | admin, librarian hoặc reader |
| phone | String | Số điện thoại |
| address | String | Địa chỉ |
| createdAt | Date | Ngày tạo |
| updatedAt | Date | Ngày cập nhật |

Email được chuẩn hóa chữ thường và kiểm tra định dạng.

### 7.2. Collection books – Sách

Model: `Book.js`

| Trường | Kiểu dữ liệu | Mô tả |
|---|---|---|
| title | String | Tên sách, bắt buộc |
| author | String | Tác giả, bắt buộc |
| category | String | Thể loại, bắt buộc |
| publisher | String | Nhà xuất bản |
| publishYear | Number | Năm xuất bản |
| description | String | Mô tả sách |
| coverImage | String | Đường dẫn ảnh bìa |
| createdAt | Date | Ngày tạo |
| updatedAt | Date | Ngày cập nhật |

### 7.3. Collection bookcopies – Bản sao sách

Model: `BookCopy.js`

| Trường | Kiểu dữ liệu | Mô tả |
|---|---|---|
| bookId | ObjectId | Tham chiếu Book |
| copyCode | String | Mã bản sao, duy nhất |
| status | String | Trạng thái bản sao |
| createdAt | Date | Ngày tạo |
| updatedAt | Date | Ngày cập nhật |

Các trạng thái:

- available: Có sẵn.
- reserved: Được đặt trước.
- borrowed: Đang được mượn.
- maintenance: Đang bảo trì.
- lost: Bị mất.

### 7.4. Collection borrowrecords – Phiếu mượn

Model: `BorrowRecord.js`

| Trường | Kiểu dữ liệu | Mô tả |
|---|---|---|
| userId | ObjectId | Tham chiếu User |
| bookCopyId | ObjectId | Tham chiếu BookCopy |
| borrowDate | Date | Ngày mượn |
| dueDate | Date | Hạn trả |
| returnDate | Date | Ngày trả, mặc định null |
| status | String | active hoặc returned |
| createdAt | Date | Ngày tạo |
| updatedAt | Date | Ngày cập nhật |

Hạn trả phải sau ngày mượn. Ngày trả không được trước ngày mượn.

### 7.5. Collection reservations – Đặt trước

Model: `Reservation.js`

| Trường | Kiểu dữ liệu | Mô tả |
|---|---|---|
| userId | ObjectId | Tham chiếu User |
| bookId | ObjectId | Tham chiếu Book |
| bookCopyId | ObjectId | Tham chiếu BookCopy, mặc định null |
| status | String | Trạng thái đặt trước |
| processedAt | Date | Thời điểm xử lý |
| createdAt | Date | Ngày tạo |
| updatedAt | Date | Ngày cập nhật |

Các trạng thái:

- pending
- approved
- rejected
- cancelled
- fulfilled

### 7.6. Collection renewalrequests – Yêu cầu gia hạn

Model: `RenewalRequest.js`

| Trường | Kiểu dữ liệu | Mô tả |
|---|---|---|
| borrowRecordId | ObjectId | Tham chiếu BorrowRecord |
| userId | ObjectId | Tham chiếu User |
| requestedDueDate | Date | Hạn trả mới đề xuất |
| status | String | Trạng thái yêu cầu |
| processedAt | Date | Thời điểm xử lý |
| createdAt | Date | Ngày tạo |
| updatedAt | Date | Ngày cập nhật |

Các trạng thái:

- pending
- processing
- approved
- rejected
- cancelled

### 7.7. Quan hệ giữa các collection

- User – BorrowRecord: một người dùng có thể có nhiều phiếu mượn.
- User – Reservation: một người dùng có thể có nhiều yêu cầu đặt trước.
- User – RenewalRequest: một người dùng có thể có nhiều yêu cầu gia hạn.
- Book – BookCopy: một sách có thể có nhiều bản sao.
- Book – Reservation: một sách có thể có nhiều yêu cầu đặt trước.
- BookCopy – BorrowRecord: bản sao sách được liên kết với các phiếu mượn.
- BookCopy – Reservation: yêu cầu đặt trước có thể được gắn với bản sao sách.
- BorrowRecord – RenewalRequest: một phiếu mượn có thể có các yêu cầu gia hạn.

## 8. Kiến trúc hệ thống

### 8.1. Kiến trúc tổng thể

Website và Mobile đều giao tiếp với Backend thông qua REST API.

```text
+----------------------+       +----------------------+
|       WEBSITE        |       |        MOBILE        |
| HTML / CSS / JS      |       | React Native / Expo  |
+----------+-----------+       +----------+-----------+
           |                              |
           +--------------+---------------+
                          |
                          | HTTP / JSON / JWT
                          |
                 +--------v---------+
                 |     BACKEND      |
                 |   Node.js        |
                 |   Express.js     |
                 +--------+---------+
                          |
                 +--------v---------+
                 |   CONTROLLERS    |
                 | Xử lý nghiệp vụ  |
                 +--------+---------+
                          |
                 +--------v---------+
                 |      MODELS      |
                 |     Mongoose     |
                 +--------+---------+
                          |
                 +--------v---------+
                 |     MONGODB      |
                 | library_service  |
                 +------------------+
```

### 8.2. Backend MVC

- Models: định nghĩa cấu trúc dữ liệu MongoDB.
- Controllers: xử lý nghiệp vụ và trả kết quả.
- Routes: khai báo các API.
- Middleware: xác thực JWT và kiểm tra quyền.
- Config: cấu hình kết nối MongoDB.
- Scripts: công cụ khởi tạo tài khoản quản trị.

### 8.3. Xác thực và bảo mật

- Mật khẩu được xử lý bằng bcryptjs.
- JWT dùng để xác thực yêu cầu.
- Middleware kiểm tra token và vai trò.
- API kiểm soát quyền truy cập dữ liệu theo người dùng.
- Backend xử lý lỗi và trả mã trạng thái HTTP phù hợp.

## 9. Danh sách REST API

API Base URL:

`http://localhost:5000/api`

Các API cần JWT được gửi kèm header:

`Authorization: Bearer <token>`

### 9.1. Authentication

| Method | Endpoint | Chức năng |
|---|---|---|
| POST | /auth/login | Đăng nhập |
| GET | /auth/me | Lấy thông tin tài khoản hiện tại |

### 9.2. Users

| Method | Endpoint | Chức năng |
|---|---|---|
| GET | /users | Danh sách người dùng |
| POST | /users | Tạo người dùng |
| GET | /users/:id | Chi tiết người dùng |
| PUT | /users/:id | Cập nhật người dùng |
| DELETE | /users/:id | Xóa người dùng |

### 9.3. Books

| Method | Endpoint | Chức năng |
|---|---|---|
| GET | /books | Danh sách và tìm kiếm sách |
| GET | /books/:id | Chi tiết sách |
| POST | /books | Thêm sách |
| PUT | /books/:id | Cập nhật sách |
| DELETE | /books/:id | Xóa sách |

### 9.4. Book Copies

| Method | Endpoint | Chức năng |
|---|---|---|
| GET | /book-copies | Danh sách bản sao |
| POST | /book-copies | Thêm bản sao |
| PUT | /book-copies/:id | Cập nhật bản sao |
| DELETE | /book-copies/:id | Xóa bản sao |

### 9.5. Borrow Records

| Method | Endpoint | Chức năng |
|---|---|---|
| GET | /borrow-records | Danh sách phiếu mượn |
| GET | /borrow-records/:id | Chi tiết phiếu mượn |
| POST | /borrow-records | Tạo phiếu mượn |
| PUT | /borrow-records/:id/return | Xử lý trả sách |

### 9.6. Reservations

| Method | Endpoint | Chức năng |
|---|---|---|
| GET | /reservations | Danh sách đặt trước |
| POST | /reservations | Tạo yêu cầu đặt trước |
| PUT | /reservations/:id | Cập nhật hoặc xử lý yêu cầu |

### 9.7. Renewals

| Method | Endpoint | Chức năng |
|---|---|---|
| GET | /renewals | Danh sách yêu cầu gia hạn |
| POST | /renewals | Gửi yêu cầu gia hạn |
| PUT | /renewals/:id | Xử lý yêu cầu gia hạn |

### 9.8. Dashboard

| Method | Endpoint | Chức năng |
|---|---|---|
| GET | /dashboard | Thống kê tổng quan |

Tổng số API: **27 endpoint**.

### 9.9. API Contract chi tiết

#### Quy ước chung

- Base URL local: `http://localhost:5000/api`
- Base URL production: `https://library-service-api-i422.onrender.com/api`
- Dữ liệu gửi và nhận sử dụng định dạng JSON.
- Các API yêu cầu đăng nhập sử dụng Header:

```http
Authorization: Bearer <token>
Content-Type: application/json
```

- `:id` là MongoDB ObjectId của tài nguyên.
- Quyền truy cập được kiểm tra tại Backend. Reader chỉ được truy cập dữ liệu của chính mình theo quy tắc nghiệp vụ.

#### 1. Authentication

| Method | Endpoint | Tham số / Request Body | Quyền | Response thành công |
|---|---|---|---|---|
| POST | /auth/login | `email`, `password` | Công khai | 200: message, token, user |
| GET | /auth/me | Không có | Đã đăng nhập | 200: thông tin người dùng hiện tại |

Ví dụ Request đăng nhập:

```json
{
  "email": "reader@library.local",
  "password": "<READER_PASSWORD>"
}
```

Ví dụ Response đăng nhập:

```json
{
  "message": "Login successful.",
  "token": "<JWT_TOKEN>",
  "user": {
    "id": "<USER_ID>",
    "name": "Nguyen Van An",
    "email": "reader@library.local",
    "role": "reader"
  }
}
```

#### 2. Users

| Method | Endpoint | Tham số / Request Body | Quyền | Response thành công |
|---|---|---|---|---|
| GET | /users | Không có | Admin, Librarian | 200: danh sách người dùng |
| POST | /users | `name, email, password, role, phone, address` | Admin | 201: người dùng vừa tạo |
| GET | /users/:id | Path: id | Admin, Librarian | 200: thông tin người dùng |
| PUT | /users/:id | Path: id; body gồm `name, email, role, phone, address` | Admin | 200: người dùng sau cập nhật |
| DELETE | /users/:id | Path: id | Admin | 200: thông báo xóa |

Ví dụ tạo người dùng:

```json
{
  "name": "Nguyen Van An",
  "email": "reader@example.com",
  "password": "Reader123",
  "role": "reader",
  "phone": "0900000000",
  "address": "Nha Trang"
}
```

Response tạo người dùng không chứa trường password.

#### 3. Books

| Method | Endpoint | Tham số / Request Body | Quyền | Response thành công |
|---|---|---|---|---|
| GET | /books | Query: `search`, `category` | Đã đăng nhập | 200: danh sách sách |
| GET | /books/:id | Path: id | Đã đăng nhập | 200: thông tin sách |
| POST | /books | `title, author, category, publisher, publishYear, description, coverImage` | Admin, Librarian | 201: sách vừa tạo |
| PUT | /books/:id | Path: id; các trường sách cần cập nhật | Admin, Librarian | 200: sách sau cập nhật |
| DELETE | /books/:id | Path: id | Admin | 200: thông báo xóa |

Ví dụ tạo sách:

```json
{
  "title": "Lap Trinh NodeJS",
  "author": "Nguyen Van A",
  "category": "Cong nghe thong tin",
  "publisher": "Nha xuat ban",
  "publishYear": 2025,
  "description": "Sach hoc lap trinh",
  "coverImage": ""
}
```

Ví dụ Response:

```json
{
  "message": "Book created successfully.",
  "book": {
    "_id": "<BOOK_ID>",
    "title": "Lap Trinh NodeJS",
    "author": "Nguyen Van A",
    "category": "Cong nghe thong tin"
  }
}
```

#### 4. Book Copies

| Method | Endpoint | Tham số / Request Body | Quyền | Response thành công |
|---|---|---|---|---|
| GET | /book-copies | Query: `status`, `bookId` | Đã đăng nhập | 200: danh sách bản sao |
| POST | /book-copies | `bookId, copyCode` | Admin, Librarian | 201: bản sao vừa tạo |
| PUT | /book-copies/:id | Path: id; body: `status` | Admin, Librarian | 200: bản sao sau cập nhật |
| DELETE | /book-copies/:id | Path: id | Admin | 200: thông báo xóa (409 nếu đang `borrowed`/`reserved`) |

Các giá trị status hợp lệ: `available`, `reserved`, `borrowed`, `maintenance`, `lost`.

Ví dụ tạo bản sao:

```json
{
  "bookId": "<BOOK_ID>",
  "copyCode": "BOOK-001"
}
```

#### 5. Borrow Records

| Method | Endpoint | Tham số / Request Body | Quyền | Response thành công |
|---|---|---|---|---|
| GET | /borrow-records | Query: `userId`, `status` | Đã đăng nhập; Reader chỉ xem phiếu của mình (truyền `userId` khác trả `403`) | 200: danh sách phiếu mượn |
| GET | /borrow-records/:id | Path: id | Đã đăng nhập; Reader chỉ xem phiếu của mình | 200: chi tiết phiếu mượn |
| POST | /borrow-records | `userId, bookCopyId, dueDate` | Admin, Librarian | 201: phiếu mượn vừa tạo |
| PUT | /borrow-records/:id/return | Path: id | Admin, Librarian | 200: phiếu mượn sau khi trả |

Giá trị status lọc: `active`, `returned`.

Ví dụ tạo phiếu mượn:

```json
{
  "userId": "<USER_ID>",
  "bookCopyId": "<BOOK_COPY_ID>",
  "dueDate": "2027-02-05"
}
```

#### 6. Reservations

| Method | Endpoint | Tham số / Request Body | Quyền | Response thành công |
|---|---|---|---|---|
| GET | /reservations | Query: `userId`, `status` | Đã đăng nhập; Reader chỉ xem dữ liệu của mình | 200: danh sách đặt trước |
| POST | /reservations | `bookId` | Reader | 201: yêu cầu đặt trước |
| PUT | /reservations/:id | Path: id; body: `status`, có thể có `dueDate` khi hoàn tất | Reader sở hữu yêu cầu hoặc Admin, Librarian | 200: yêu cầu sau xử lý |

Ví dụ tạo yêu cầu đặt trước:

```json
{
  "bookId": "<BOOK_ID>"
}
```

Các giá trị status: `pending`, `approved`, `rejected`, `cancelled`, `fulfilled`.

Reader chỉ được hủy yêu cầu đặt trước của mình khi trạng thái là `pending` hoặc `approved`. Admin và Librarian có thể duyệt, từ chối hoặc hoàn tất yêu cầu theo trạng thái hiện tại.

Khi hoàn tất yêu cầu, Backend có thể nhận thêm `dueDate`. Nếu không gửi, Backend sử dụng hạn trả mặc định theo nghiệp vụ.

#### 7. Renewals

| Method | Endpoint | Tham số / Request Body | Quyền | Response thành công |
|---|---|---|---|---|
| GET | /renewals | Query: `userId`, `status` | Đã đăng nhập; Reader chỉ xem dữ liệu của mình | 200: danh sách yêu cầu gia hạn |
| POST | /renewals | `borrowRecordId, requestedDueDate` | Reader | 201: yêu cầu gia hạn vừa tạo |
| PUT | /renewals/:id | Path: id; body: `status` | Admin, Librarian | 200: yêu cầu sau xử lý |

Ví dụ gửi yêu cầu gia hạn:

```json
{
  "borrowRecordId": "<BORROW_RECORD_ID>",
  "requestedDueDate": "2027-02-05"
}
```

Giá trị status khi xử lý: `approved`, `rejected`. Yêu cầu mới có trạng thái `pending`.

#### 8. Dashboard

| Method | Endpoint | Tham số / Request Body | Quyền | Response thành công |
|---|---|---|---|---|
| GET | /dashboard | Không có | Admin, Librarian | 200: thống kê tổng quan |

Response thống kê gồm:

- `totalUsers`
- `totalReaders`
- `totalBooks`
- `totalCopies`
- `availableCopies`
- `borrowedCopies`
- `activeBorrows`
- `overdueBorrows`
- `pendingReservations`
- `pendingRenewals`

#### 9. Mã HTTP và xử lý lỗi

| HTTP Status | Ý nghĩa | Trường hợp sử dụng |
|---|---|---|
| 200 | OK | Truy vấn, cập nhật hoặc xử lý thành công |
| 201 | Created | Tạo tài nguyên thành công |
| 400 | Bad Request | Thiếu dữ liệu, sai định dạng hoặc tham số không hợp lệ |
| 401 | Unauthorized | Chưa đăng nhập hoặc token không hợp lệ |
| 403 | Forbidden | Không đủ quyền hoặc truy cập dữ liệu người khác |
| 404 | Not Found | Không tìm thấy tài nguyên hoặc endpoint |
| 409 | Conflict | Dữ liệu trùng lặp hoặc thao tác không phù hợp trạng thái |
| 500 | Internal Server Error | Lỗi xử lý phía máy chủ |

Response lỗi có dạng JSON:

```json
{
  "message": "Error message"
}
```

#### 10. Nguyên tắc kiểm soát truy cập

- Mật khẩu người dùng được băm bằng bcrypt trước khi lưu vào MongoDB.
- JWT được sử dụng để xác thực người dùng.
- Các API nghiệp vụ yêu cầu đăng nhập được bảo vệ bằng `authMiddleware`.
- Các thao tác quản trị được giới hạn bằng `roleMiddleware` và kiểm tra quyền tại Controller.
- Reader chỉ được xem và thao tác trên dữ liệu thuộc tài khoản của mình theo quy tắc nghiệp vụ.
- Backend kiểm tra dữ liệu đầu vào, ObjectId, trạng thái nghiệp vụ và quyền truy cập trước khi xử lý.
- Không trả về trường mật khẩu trong dữ liệu người dùng gửi cho Client.

## 10. Cấu trúc thư mục dự án

```text
FinalExam/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── bookController.js
│   │   ├── bookCopyController.js
│   │   ├── borrowRecordController.js
│   │   ├── dashboardController.js
│   │   ├── renewalController.js
│   │   ├── reservationController.js
│   │   └── userController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── roleMiddleware.js
│   ├── models/
│   │   ├── Book.js
│   │   ├── BookCopy.js
│   │   ├── BorrowRecord.js
│   │   ├── RenewalRequest.js
│   │   ├── Reservation.js
│   │   └── User.js
│   ├── routes/
│   ├── scripts/
│   ├── server.js
│   └── package.json
│
├── mobile/
│   ├── components/
│   ├── context/
│   ├── navigation/
│   ├── screens/
│   ├── services/
│   ├── theme/
│   ├── App.js
│   └── package.json
│
├── website/
│   ├── assets/
│   ├── css/
│   ├── js/
│   ├── pages/
│   └── index.html
│
├── screenshots/
├── DOC.md
├── README.md
└── Library Service API.postman_collection.json
```

## 11. Cài đặt và chạy dự án

### 11.1. Yêu cầu môi trường

- Node.js và npm.
- MongoDB Server hoặc MongoDB Atlas.
- Git.
- Trình duyệt web.
- Expo CLI thông qua npx.

### 11.2. Khởi chạy Backend

Mở CMD tại thư mục dự án:

```cmd
cd backend
npm install
```

Tạo file `.env` trong thư mục backend và cấu hình các biến môi trường cần thiết:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/library_service
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=1d
```

Không đưa thông tin bí mật trong `.env` lên GitHub.

Chạy Backend:

```cmd
npm run dev
```

Backend:

`http://localhost:5000`

### 11.3. Khởi chạy Website

Sau khi Backend hoạt động, mở trình duyệt:

`http://localhost:5000/website/`

Website được phục vụ bởi Express Static.

### 11.4. Khởi chạy Mobile

Mở CMD mới:

```cmd
cd mobile
npm install
```

Sao chép `mobile/.env.example` thành `mobile/.env` và chọn địa chỉ API:

```env
EXPO_PUBLIC_API_URL=http://localhost:5000/api
```

Chạy Expo Web:

```cmd
npx expo start --web
```

Mở địa chỉ Local được Expo hiển thị trong CMD.

Chạy trên Android thật hoặc máy ảo: đổi `localhost` thành IP LAN của máy tính chạy Backend (ví dụ `http://192.168.1.10:5000/api`) hoặc địa chỉ Backend đã deploy, rồi chạy `npx expo start --android`.

Lưu ý: lưu token mã hóa (expo-secure-store) và thông báo nhắc hạn chỉ hoạt động trên Android/iOS, không hoạt động trên Expo Web.

### 11.5. Build APK

```cmd
npm install -g eas-cli
eas login
eas build --platform android --profile preview
```

Profile `preview` và `production` trong `mobile/eas.json` đã cấu hình sẵn `EXPO_PUBLIC_API_URL` trỏ tới Backend đã deploy, vì file `mobile/.env` không được đưa lên EAS. Giá trị mặc định trong `mobile/services/api.js` cũng là địa chỉ Backend đã deploy, không phải `localhost`.

## 12. Kiểm thử hệ thống

Các nội dung đã được kiểm tra trong quá trình phát triển:

### 12.1. Backend

- Kết nối MongoDB.
- Đăng nhập và xác thực JWT.
- Kiểm tra quyền truy cập theo vai trò.
- Kiểm tra dữ liệu trùng email.
- Kiểm tra thao tác với người dùng.
- Kiểm tra quyền sở hữu dữ liệu.
- Kiểm tra quy trình đặt trước và hoàn tất đặt trước.
- Kiểm tra quy trình mượn và trả sách.
- Kiểm tra yêu cầu gia hạn được duyệt và bị từ chối.
- Kiểm tra dữ liệu Dashboard.

### 12.2. Website

- Đăng nhập tài khoản nhân viên.
- Hiển thị Dashboard.
- Tra cứu và quản lý sách.
- Quản lý bản sao sách.
- Quản lý người đọc.
- Theo dõi mượn trả.
- Xử lý đặt trước.
- Xử lý gia hạn.

### 12.3. Mobile

- Đăng nhập tài khoản Reader.
- Hiển thị trang chủ.
- Tìm kiếm sách từ Backend.
- Xem chi tiết sách.
- Gửi và hủy yêu cầu đặt trước.
- Theo dõi phiếu mượn.
- Gửi yêu cầu gia hạn.
- Xem thông tin cá nhân.
- Kiểm tra dữ liệu trả về từ API.

Kiểm thử trên thiết bị Android thật (APK build từ profile `preview`):

- Cài APK và đăng nhập bằng tài khoản Reader; tài khoản không phải Reader bị từ chối với thông báo "Ứng dụng chỉ dành cho tài khoản độc giả".
- Ngắt wifi rồi thao tác: ứng dụng hiện thông báo "Không thể kết nối đến máy chủ" và không bị thoát; bật lại mạng, tải lại thì dữ liệu hiển thị bình thường.

### 12.4. Kiểm tra tích hợp

Website và Mobile sử dụng chung Backend và MongoDB.

Dữ liệu được truy xuất qua API nên thay đổi từ một giao diện có thể được giao diện còn lại nhận được khi tải lại dữ liệu.

### 12.5. Postman Collection

File `Library Service API.postman_collection.json` nằm ở thư mục gốc repository, import trực tiếp vào Postman hoặc chạy tự động bằng Newman:

- Biến collection `baseUrl` mặc định trỏ tới `https://library-service-api-i422.onrender.com/api`; chạy local thì đổi thành `http://localhost:5000/api` (hoặc truyền `--env-var "baseUrl=http://localhost:5000/api"` khi chạy Newman).
- Điền biến `adminPassword` (tab Variables trong Postman hoặc `--env-var "adminPassword=..."` khi chạy Newman) trước khi chạy.
- Các request Login tự lưu token (`token`, `adminToken`, `reader2Token`); các request Create tự lưu ID (`bookId`, `copyId`, `readerId`, `recordId`, `reservationId`) để dùng cho Update, Delete, Return phía sau.
- `Create Book Copy` dùng mã bản sao động `DEMENT-TEST-{{$timestamp}}` và xóa lại ở `Delete Test Book Copy` (`DELETE /api/book-copies/:id`); `Get Book Copies Admin` tự động chọn bản sao `available` cho `Create Borrow Record`.
- Biến `foreignRecordId` trỏ tới phiếu mượn của tài khoản khác Reader 1 (Reader 2) để kiểm tra `403` cho `Reader Access Other Borrow Record`, còn `Reader 2 Access Reader 1 Borrow Record` kiểm tra `403` trên `demoRecordId` (phiếu mượn của Reader 1).
- Chạy bằng Collection Runner từ trên xuống hoặc bằng lệnh: `npx newman run "Library Service API.postman_collection.json" --env-var "baseUrl=http://localhost:5000/api" --env-var "adminPassword=<ADMIN_PASSWORD>"`.

## 13. Trạng thái bàn giao

| Hạng mục | Trạng thái |
|---|---|
| Backend | Đã xây dựng và triển khai |
| MongoDB Models | Đã xây dựng |
| REST API | Đã xây dựng 27 endpoint |
| MongoDB Atlas | Đã kết nối và đồng bộ dữ liệu |
| Website | Đã xây dựng và triển khai HTTPS |
| Mobile React Native | Đã xây dựng |
| Kiểm thử Expo Web | Đã thực hiện |
| Kiểm thử tích hợp Website và Mobile | Đã thực hiện |
| Kiểm thử chức năng gia hạn | Đã thực hiện |
| README.md | Đã cập nhật |
| DOC.md | Đã hoàn thiện nội dung |
| Postman Collection | Đã bổ sung, có biến collection và test script |
| Ảnh chụp màn hình minh chứng | Đã bổ sung |
| APK Android | Đã build, cài đặt và kiểm thử trên thiết bị Android thật (đăng nhập Reader, báo lỗi khi mất mạng) |
| Thông báo nhắc hạn trả sách | Đã xây dựng (thông báo cục bộ, đặt lịch khi mở màn hình Sách đang mượn) |
| Lưu token trên Android | Dùng expo-secure-store |
| Deploy HTTPS | Đã triển khai Backend và Website |

### 13.1. Địa chỉ triển khai

- Backend API: https://library-service-api-i422.onrender.com/api
- Website Admin: https://library-service-api-i422.onrender.com/website/
- Android APK (mở trên điện thoại Android, bấm Install): https://expo.dev/accounts/voduyanh/projects/mobile/builds/f9bf158c-696c-46b9-a1da-e94b3ac7e7a1
- Expo EAS Build: https://expo.dev/accounts/voduyanh/projects/mobile/builds/f9bf158c-696c-46b9-a1da-e94b3ac7e7a1
- Android Application ID: `com.voduyanh.mobile`

## 14. Kết luận

Library Service xây dựng hệ thống quản lý thư viện gồm Backend, Website và ứng dụng Mobile. Hệ thống sử dụng Node.js, Express.js, MongoDB, HTML, CSS, JavaScript và React Native.

Các thành phần sử dụng chung REST API, có xác thực JWT và phân quyền theo vai trò. Hệ thống hỗ trợ quản lý sách, bản sao, người dùng, mượn trả, đặt trước và gia hạn.

Dự án đã hoàn thành các chức năng chính và được kiểm thử trong môi trường phát triển cũng như môi trường triển khai thực tế. Backend và Website đã được triển khai qua HTTPS, ứng dụng Android đã được build thành công dưới dạng APK. Các chức năng tích hợp giữa Website, Mobile, REST API và MongoDB Atlas đã được kiểm thử. APK đã được cài đặt và kiểm thử trên thiết bị Android: đăng nhập tài khoản Reader, gọi API qua HTTPS và xử lý lỗi khi mất kết nối mạng.
