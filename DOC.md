# DOC.md – LIBRARY SERVICE

## 1. GIỚI THIỆU ĐỀ TÀI

### 1.1. Tên đề tài

**Library Service – Hệ thống quản lý thư viện**

### 1.2. Mô tả đề tài

Library Service là ứng dụng hỗ trợ quản lý hoạt động của một thư viện. Hệ thống giúp nhân viên quản lý sách, bản sách, độc giả, việc mượn và trả sách. Độc giả có thể sử dụng ứng dụng Android để tìm kiếm sách, đặt trước sách, xem sách đang mượn và gửi yêu cầu gia hạn.

Hệ thống gồm ba phần:

- **Website:** Dành cho quản trị viên và nhân viên thư viện quản lý hoạt động.
- **Android:** Dành cho độc giả sử dụng các chức năng của thư viện.
- **Backend:** Sử dụng NodeJS, ExpressJS và MongoDB để xử lý và lưu trữ dữ liệu.

Website và Android cùng sử dụng một Backend thông qua REST API. Hai ứng dụng không kết nối trực tiếp đến MongoDB.

### 1.3. Mục tiêu

- Quản lý thông tin sách và các bản sách trong thư viện.
- Quản lý thông tin độc giả.
- Theo dõi việc mượn và trả sách.
- Hỗ trợ độc giả tìm kiếm và đặt trước sách.
- Hỗ trợ độc giả gửi yêu cầu gia hạn thời gian mượn.
- Đồng bộ dữ liệu giữa Website và Android.

## 2. ĐỐI TƯỢNG SỬ DỤNG

Hệ thống có ba loại tài khoản:

| Vai trò | Chức năng |
|---|---|
| Admin | Quản lý tài khoản và toàn bộ hệ thống |
| Librarian | Quản lý sách, bản sách, độc giả, mượn/trả và xử lý yêu cầu |
| Reader | Tìm kiếm sách, đặt trước, xem sách đang mượn và yêu cầu gia hạn |

Mỗi tài khoản chỉ được sử dụng những chức năng phù hợp với quyền của mình.

## 3. PHÂN TÍCH CHỨC NĂNG

### 3.1. Website

Website dành cho Admin và Librarian, gồm các chức năng:

1. Đăng nhập.
2. Dashboard hiển thị thông tin tổng quan của thư viện.
3. Quản lý sách: xem, thêm, sửa, xóa và tìm kiếm sách.
4. Quản lý bản sách: xem và cập nhật tình trạng từng bản sách.
5. Quản lý độc giả: xem, thêm, sửa và cập nhật thông tin độc giả.
6. Quản lý mượn sách: lập và xem phiếu mượn.
7. Quản lý trả sách: xác nhận trả sách và cập nhật tình trạng bản sách.
8. Quản lý đặt trước: xem và xử lý yêu cầu đặt trước.
9. Quản lý gia hạn: xem và chấp nhận hoặc từ chối yêu cầu gia hạn.

### 3.2. Android

Ứng dụng Android dành cho độc giả, gồm các chức năng:

1. Đăng nhập.
2. Trang chủ.
3. Xem danh sách sách.
4. Tìm kiếm sách.
5. Xem thông tin chi tiết sách.
6. Đặt trước sách.
7. Xem danh sách sách đang mượn và hạn trả.
8. Xem lịch sử mượn/trả.
9. Gửi yêu cầu gia hạn.
10. Xem thông tin tài khoản.

Ứng dụng sử dụng AsyncStorage để lưu thông tin đăng nhập cần thiết, giúp duy trì phiên đăng nhập của người dùng.

## 4. QUY TRÌNH HOẠT ĐỘNG

### 4.1. Đăng nhập

1. Người dùng nhập email và mật khẩu.
2. Ứng dụng gửi thông tin đăng nhập đến Backend.
3. Backend kiểm tra tài khoản và mật khẩu.
4. Nếu thông tin hợp lệ, Backend trả về JWT.
5. Người dùng truy cập các chức năng theo quyền tài khoản.

### 4.2. Quản lý sách

1. Nhân viên đăng nhập Website.
2. Chọn chức năng quản lý sách.
3. Nhân viên thêm, sửa, xóa hoặc tìm kiếm thông tin sách.
4. Backend kiểm tra dữ liệu và xử lý yêu cầu.
5. MongoDB lưu thông tin mới.
6. Android có thể lấy dữ liệu sách mới thông qua API.

### 4.3. Đặt trước sách

1. Độc giả đăng nhập ứng dụng Android.
2. Tìm kiếm và chọn sách muốn đặt trước.
3. Gửi yêu cầu đặt trước.
4. Backend kiểm tra thông tin và lưu yêu cầu.
5. Nhân viên xem yêu cầu trên Website.
6. Nhân viên chấp nhận hoặc từ chối yêu cầu.
7. Khi giao sách cho độc giả, nhân viên lập phiếu mượn.

Đặt trước sách không đồng nghĩa với việc đã mượn sách. Phiếu mượn chỉ được tạo khi nhân viên thực hiện việc giao sách.

### 4.4. Mượn và trả sách

1. Nhân viên chọn độc giả và bản sách cần cho mượn.
2. Hệ thống kiểm tra bản sách có thể cho mượn hay không.
3. Backend tạo phiếu mượn và cập nhật tình trạng bản sách.
4. Khi độc giả trả sách, nhân viên xác nhận trả.
5. Backend cập nhật ngày trả, trạng thái phiếu mượn và tình trạng bản sách.

### 4.5. Gia hạn sách

1. Độc giả vào danh sách sách đang mượn.
2. Chọn phiếu mượn muốn gia hạn.
3. Gửi yêu cầu gia hạn.
4. Nhân viên xem yêu cầu trên Website.
5. Nhân viên chấp nhận hoặc từ chối.
6. Nếu được chấp nhận, Backend cập nhật hạn trả mới.

## 5. THIẾT KẾ CƠ SỞ DỮ LIỆU MONGODB

Hệ thống sử dụng MongoDB để lưu trữ dữ liệu. Các collection chính gồm:

### 5.1. Collection users

Lưu thông tin tài khoản của người sử dụng hệ thống.

| Trường | Kiểu dữ liệu | Mô tả |
|---|---|---|
| _id | ObjectId | Mã tài khoản |
| name | String | Họ tên |
| email | String | Email đăng nhập |
| password | String | Mật khẩu đã mã hóa |
| role | String | Vai trò: admin, librarian, reader |
| phone | String | Số điện thoại |
| address | String | Địa chỉ |
| createdAt | Date | Ngày tạo |

### 5.2. Collection books

Lưu thông tin đầu sách.

| Trường | Kiểu dữ liệu | Mô tả |
|---|---|---|
| _id | ObjectId | Mã sách |
| title | String | Tên sách |
| author | String | Tác giả |
| category | String | Thể loại |
| publisher | String | Nhà xuất bản |
| publishYear | Number | Năm xuất bản |
| description | String | Mô tả sách |
| coverImage | String | Ảnh bìa |

### 5.3. Collection bookCopies

Lưu thông tin từng bản sách thuộc một đầu sách.

| Trường | Kiểu dữ liệu | Mô tả |
|---|---|---|
| _id | ObjectId | Mã bản sách |
| bookId | ObjectId | Mã đầu sách |
| copyCode | String | Mã bản sách |
| status | String | Tình trạng bản sách |
| createdAt | Date | Ngày tạo |

Các trạng thái bản sách:

- available: Có thể cho mượn.
- reserved: Đang được giữ cho yêu cầu đặt trước.
- borrowed: Đang được mượn.
- maintenance: Đang bảo trì.
- lost: Bị mất.

### 5.4. Collection borrowRecords

Lưu thông tin mượn và trả sách.

| Trường | Kiểu dữ liệu | Mô tả |
|---|---|---|
| _id | ObjectId | Mã phiếu mượn |
| userId | ObjectId | Mã độc giả |
| bookCopyId | ObjectId | Mã bản sách |
| borrowDate | Date | Ngày mượn |
| dueDate | Date | Hạn trả |
| returnDate | Date | Ngày trả |
| status | String | Trạng thái phiếu mượn |

Trạng thái lưu trữ gồm active và returned. Phiếu mượn quá hạn được xác định dựa vào hạn trả và ngày hiện tại.

### 5.5. Collection reservations

Lưu thông tin yêu cầu đặt trước sách.

| Trường | Kiểu dữ liệu | Mô tả |
|---|---|---|
| _id | ObjectId | Mã đặt trước |
| userId | ObjectId | Mã độc giả |
| bookId | ObjectId | Mã đầu sách |
| status | String | Trạng thái yêu cầu |
| createdAt | Date | Ngày đặt |
| processedAt | Date | Ngày xử lý |

Các trạng thái gồm pending, approved, rejected, cancelled, fulfilled.

### 5.6. Collection renewalRequests

Lưu thông tin yêu cầu gia hạn.

| Trường | Kiểu dữ liệu | Mô tả |
|---|---|---|
| _id | ObjectId | Mã yêu cầu |
| borrowRecordId | ObjectId | Mã phiếu mượn |
| userId | ObjectId | Mã độc giả |
| requestedDueDate | Date | Hạn trả mong muốn |
| status | String | Trạng thái yêu cầu |
| createdAt | Date | Ngày gửi yêu cầu |
| processedAt | Date | Ngày xử lý |

Các trạng thái gồm pending, approved, rejected, cancelled.

### 5.7. Quan hệ giữa các collection

- Một đầu sách có thể có nhiều bản sách.
- Một độc giả có thể có nhiều phiếu mượn.
- Một bản sách có thể xuất hiện trong nhiều phiếu mượn ở những thời điểm khác nhau.
- Một độc giả có thể gửi nhiều yêu cầu đặt trước.
- Một phiếu mượn có thể có các yêu cầu gia hạn.

Các trường userId, bookId, bookCopyId và borrowRecordId được sử dụng để liên kết dữ liệu giữa các collection.

## 6. THIẾT KẾ BACKEND VÀ REST API

### 6.1. Công nghệ sử dụng

- NodeJS: Môi trường chạy JavaScript phía máy chủ.
- ExpressJS: Xây dựng Backend và REST API.
- MongoDB: Lưu trữ dữ liệu.
- Mongoose: Kết nối và thao tác với MongoDB.
- bcrypt: Mã hóa mật khẩu.
- JSON Web Token (JWT): Xác thực người dùng.

### 6.2. Danh sách API dự kiến

**Nhóm đăng nhập và tài khoản**

| STT | Method | Endpoint | Chức năng |
|---|---|---|---|
| 1 | POST | /api/auth/login | Đăng nhập |
| 2 | GET | /api/auth/me | Lấy thông tin tài khoản hiện tại |
| 3 | GET | /api/users | Lấy danh sách tài khoản |
| 4 | POST | /api/users | Tạo tài khoản |
| 5 | GET | /api/users/:id | Xem tài khoản |
| 6 | PUT | /api/users/:id | Cập nhật tài khoản |
| 7 | DELETE | /api/users/:id | Xóa tài khoản |

**Nhóm quản lý sách**

| STT | Method | Endpoint | Chức năng |
|---|---|---|---|
| 8 | GET | /api/books | Lấy danh sách và tìm kiếm sách |
| 9 | POST | /api/books | Thêm sách |
| 10 | GET | /api/books/:id | Xem chi tiết sách |
| 11 | PUT | /api/books/:id | Cập nhật sách |
| 12 | DELETE | /api/books/:id | Xóa sách |
| 13 | GET | /api/book-copies | Lấy danh sách bản sách |
| 14 | POST | /api/book-copies | Thêm bản sách |
| 15 | PUT | /api/book-copies/:id | Cập nhật bản sách |

**Nhóm mượn và trả sách**

| STT | Method | Endpoint | Chức năng |
|---|---|---|---|
| 16 | GET | /api/borrow-records | Lấy danh sách phiếu mượn |
| 17 | POST | /api/borrow-records | Tạo phiếu mượn |
| 18 | GET | /api/borrow-records/:id | Xem chi tiết phiếu mượn |
| 19 | PUT | /api/borrow-records/:id/return | Xác nhận trả sách |

**Nhóm đặt trước sách**

| STT | Method | Endpoint | Chức năng |
|---|---|---|---|
| 20 | GET | /api/reservations | Lấy danh sách đặt trước |
| 21 | POST | /api/reservations | Tạo yêu cầu đặt trước |
| 22 | PUT | /api/reservations/:id | Xử lý yêu cầu đặt trước |

**Nhóm gia hạn**

| STT | Method | Endpoint | Chức năng |
|---|---|---|---|
| 23 | GET | /api/renewals | Lấy danh sách yêu cầu gia hạn |
| 24 | POST | /api/renewals | Gửi yêu cầu gia hạn |
| 25 | PUT | /api/renewals/:id | Xử lý yêu cầu gia hạn |

**Nhóm Dashboard**

| STT | Method | Endpoint | Chức năng |
|---|---|---|---|
| 26 | GET | /api/dashboard | Lấy dữ liệu thống kê thư viện |

Danh sách trên có 26 cặp HTTP method và endpoint dự kiến. Các API sẽ được xây dựng và kiểm thử trong quá trình thực hiện.

### 6.3. Xử lý API

Backend sẽ thực hiện:

- Kiểm tra dữ liệu đầu vào.
- Kiểm tra ID trước khi truy vấn dữ liệu.
- Trả về dữ liệu theo định dạng JSON.
- Sử dụng HTTP status phù hợp.
- Xử lý lỗi khi dữ liệu không hợp lệ hoặc không tìm thấy.
- Kiểm tra JWT và quyền truy cập.
- Kiểm tra quyền sở hữu dữ liệu của độc giả trước khi xem hoặc thao tác với phiếu mượn và yêu cầu của mình.

## 7. THIẾT KẾ GIAO DIỆN

### 7.1. Website

Website dự kiến có các trang:

1. Trang đăng nhập.
2. Trang Dashboard.
3. Trang quản lý sách và bản sách.
4. Trang quản lý độc giả.
5. Trang quản lý mượn và trả sách.
6. Trang quản lý đặt trước và gia hạn.

### 7.2. Android

Ứng dụng Android dự kiến có các màn hình:

1. Màn hình đăng nhập.
2. Màn hình trang chủ.
3. Màn hình danh sách và tìm kiếm sách.
4. Màn hình chi tiết sách.
5. Màn hình sách đang mượn.
6. Màn hình lịch sử mượn/trả.
7. Màn hình đặt trước và yêu cầu gia hạn.
8. Màn hình tài khoản.

Ứng dụng sử dụng React Native và Expo, có điều hướng giữa các màn hình. Các màn hình sử dụng components, props, state, hooks và services để gọi API.

## 8. KIẾN TRÚC HỆ THỐNG

### 8.1. Sơ đồ hoạt động

```text
       WEBSITE
           |
           | REST API
           |
       BACKEND
       NodeJS
       ExpressJS
           |
           | MVC
           |
        MODEL
           |
           |
        MONGODB


       ANDROID
    React Native
       Expo
           |
           | REST API
           |
       BACKEND
```

### 8.2. Cấu trúc Backend dự kiến

```text
backend/
├── config/
├── controllers/
├── middleware/
├── models/
├── routes/
├── .env
├── package.json
└── server.js
```

### 8.3. Cấu trúc Mobile dự kiến

```text
mobile/
├── assets/
├── components/
├── screens/
├── navigation/
├── services/
├── context/
├── App.js
└── package.json
```

## 9. KẾ HOẠCH THỰC HIỆN

| Giai đoạn | Công việc |
|---|---|
| 1 | Phân tích đề tài và thiết kế cơ sở dữ liệu |
| 2 | Xây dựng Backend và kết nối MongoDB |
| 3 | Xây dựng REST API và kiểm thử bằng Postman |
| 4 | Xây dựng Website |
| 5 | Xây dựng ứng dụng Android |
| 6 | Kết nối Website và Android với Backend |
| 7 | Kiểm thử, sửa lỗi và hoàn thiện sản phẩm |
| 8 | Deploy Website, Backend và chuẩn bị APK |

## 10. KIỂM THỬ VÀ KẾT QUẢ DỰ KIẾN

Hệ thống sẽ được kiểm tra các nội dung sau:

1. Đăng nhập bằng tài khoản hợp lệ và không hợp lệ.
2. Thêm, sửa, xóa và tìm kiếm sách.
3. Quản lý các bản sách trong thư viện.
4. Tạo phiếu mượn và xác nhận trả sách.
5. Đặt trước sách và xử lý yêu cầu đặt trước.
6. Gửi và xử lý yêu cầu gia hạn.
7. Kiểm tra quyền truy cập theo vai trò.
8. Kiểm tra dữ liệu giữa Website và Android có được đồng bộ hay không.
9. Kiểm tra API khi gửi thiếu dữ liệu hoặc ID không hợp lệ.
10. Kiểm tra ứng dụng Android khi mất kết nối mạng.

Kết quả dự kiến là một hệ thống quản lý thư viện có thể sử dụng trên Website và Android, dùng chung dữ liệu thông qua Backend NodeJS, ExpressJS và MongoDB.

## 11. SẢN PHẨM BÀN GIAO

- Source code Backend.
- Source code ứng dụng Android.
- Source code Website.
- Cơ sở dữ liệu MongoDB và dữ liệu mẫu.
- Postman Collection để kiểm thử API.
- README.md hướng dẫn cài đặt và sử dụng.
- DOC.md phân tích và thiết kế hệ thống.
- Đường dẫn Website và Backend sau khi deploy.
- File APK Android.
- Hình ảnh minh chứng quá trình thực hiện và kết quả.