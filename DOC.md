# DOC.md – TÀI LIỆU DỰ ÁN LIBRARY SERVICE

## 1. Thông tin sinh viên

- **Họ và tên:** Võ Duy Anh
- **Lớp:** CNTT18A
- **Mã sinh viên:** CDCNTT18A04
- **Tên đề tài:** Library Service – Hệ thống quản lý thư viện
- **Mã đề tài:** 26

## 2. Bài toán thực tế, mục tiêu và phạm vi

### 2.1. Bài toán thực tế

Thư viện cần quản lý thông tin đầu sách, số lượng bản sao, tài khoản người dùng, hoạt động mượn – trả, yêu cầu đặt trước và yêu cầu gia hạn. Nếu quản lý bằng sổ sách hoặc các tệp rời rạc, nhân viên khó theo dõi tình trạng từng bản sao, lịch sử mượn, hạn trả và trạng thái xử lý yêu cầu.

Library Service được xây dựng nhằm tập trung dữ liệu thư viện trên MongoDB và cung cấp hai giao diện Website, Mobile cùng sử dụng một Backend REST API. Nhân viên sử dụng Website và các chức năng tương ứng trên Mobile để quản lý nghiệp vụ; Reader sử dụng Mobile để tra cứu sách, đặt trước, theo dõi mượn và gửi yêu cầu gia hạn.

### 2.2. Mục tiêu

- Quản lý tài khoản và phân quyền theo ba vai trò Admin, Librarian, Reader.
- Quản lý đầu sách và các bản sao sách.
- Theo dõi phiếu mượn, hạn trả và thao tác trả sách.
- Tiếp nhận, xử lý và theo dõi yêu cầu đặt trước.
- Tiếp nhận, phê duyệt hoặc từ chối yêu cầu gia hạn.
- Cung cấp Dashboard thống kê cho nhân viên.
- Cho phép Reader tra cứu sách, xem thông tin cá nhân và theo dõi hoạt động thư viện trên Mobile.
- Bổ sung Reading List, Favorites và thông báo cục bộ nhắc hạn trả sách.

### 2.3. Phạm vi và giới hạn

- Dữ liệu phục vụ học tập và trình diễn; không sử dụng để vận hành một thư viện thương mại thực tế.
- Hệ thống không tích hợp thanh toán trực tuyến.
- Mobile và Website không kết nối trực tiếp MongoDB; mọi thao tác dữ liệu đi qua Backend.
- Phân quyền được kiểm tra ở Backend, không chỉ dựa vào việc ẩn/hiện nút trên giao diện.
- Reading List và Favorites là dữ liệu lưu cục bộ, không phải collection nghiệp vụ trên MongoDB.
- Thông báo nhắc hạn là thông báo cục bộ trên thiết bị, không phải dịch vụ gửi thông báo từ máy chủ.

## 3. Vai trò, quyền hạn và luồng nghiệp vụ

### 3.1. Vai trò người dùng

| Vai trò   | Trách nhiệm và quyền hạn chính                                                                                                                |
|:----------|:----------------------------------------------------------------------------------------------------------------------------------------------|
| Admin     | Quản lý người dùng; quản lý sách và bản sao; theo dõi, xử lý mượn – trả, đặt trước, gia hạn; xem Dashboard.                                   |
| Librarian | Quản lý sách và bản sao theo quyền; thực hiện mượn – trả; xử lý đặt trước và gia hạn; xem Dashboard và thông tin người dùng theo quyền.       |
| Reader    | Tra cứu sách; xem chi tiết; gửi/hủy yêu cầu đặt trước của mình; xem phiếu mượn của mình; gửi yêu cầu gia hạn; quản lý Reading List/Favorites. |

### 3.2. Phân quyền theo chức năng

| Chức năng                     | Admin                   | Librarian      | Reader                  |
|:------------------------------|:------------------------|:---------------|:------------------------|
| Đăng nhập, xem hồ sơ hiện tại | Có                      | Có             | Có                      |
| Xem danh sách/chi tiết sách   | Có                      | Có             | Có                      |
| Thêm, sửa sách                | Có                      | Có             | Không                   |
| Xóa sách                      | Có                      | Không          | Không                   |
| Xem bản sao sách              | Có                      | Có             | Có theo API được bảo vệ |
| Thêm, sửa bản sao             | Có                      | Có             | Không                   |
| Xóa bản sao                   | Có                      | Không          | Không                   |
| Quản lý người dùng            | Có                      | Xem theo quyền | Không                   |
| Tạo phiếu mượn, trả sách      | Có                      | Có             | Không                   |
| Xem phiếu mượn                | Tất cả theo quyền       | Theo nghiệp vụ | Chỉ của mình            |
| Gửi/hủy đặt trước             | Không phải luồng Reader | Xử lý yêu cầu  | Chỉ yêu cầu của mình    |
| Xử lý đặt trước               | Có                      | Có             | Không                   |
| Gửi yêu cầu gia hạn           | Không phải luồng Reader | Không          | Chỉ phiếu mượn của mình |
| Xử lý gia hạn                 | Có                      | Có             | Không                   |
| Dashboard                     | Có                      | Có             | Không                   |

Quyền cụ thể được quyết định bởi các route, middleware và controller đang triển khai. Bảng này mô tả quyền nghiệp vụ tổng quát; khi có khác biệt, API thực tế và mã nguồn Backend là căn cứ cuối cùng.

### 3.3. Luồng nghiệp vụ tổng quát

``` text
Admin / Librarian quản lý đầu sách
              |
              v
       Tạo các bản sao
              |
              v
Reader tra cứu sách trên Mobile
              |
       +------+------+
       |             |
       v             v
  Đặt trước      Nhân viên lập
       |          phiếu mượn
       v             |
Nhân viên xử lý      v
       |         Reader theo dõi
       v          hạn trả sách
Hoàn tất / Từ chối      |
                       v
                 Trả sách tại quầy
                       |
                       v
                Cập nhật trạng thái
```

### 3.4. Quy trình đăng nhập

1.  Người dùng nhập email và mật khẩu trên Website hoặc Mobile.
2.  Client gửi thông tin đến `POST /api/auth/login`.
3.  Backend tìm tài khoản và kiểm tra mật khẩu đã băm.
4.  Nếu hợp lệ, Backend trả JWT và thông tin người dùng.
5.  Client lưu phiên đăng nhập theo nền tảng và gửi JWT trong header `Authorization` ở các request cần xác thực.
6.  Backend xác minh token và vai trò trước khi cho phép thực hiện nghiệp vụ.

### 3.5. Quy trình quản lý sách và bản sao

1.  Admin/Librarian tạo hoặc cập nhật thông tin đầu sách.
2.  Backend kiểm tra dữ liệu và lưu vào collection `books`.
3.  Nhân viên tạo từng bản sao, mỗi bản sao có `copyCode` riêng.
4.  Backend lưu bản sao trong `bookcopies`, liên kết với đầu sách bằng `bookId`.
5.  Trạng thái bản sao được cập nhật trong quá trình đặt trước, mượn, trả hoặc bảo trì.

### 3.6. Quy trình đặt trước

1.  Reader tìm kiếm và mở chi tiết sách.
2.  Reader gửi yêu cầu đặt trước.
3.  Backend kiểm tra sách và điều kiện nghiệp vụ.
4.  Yêu cầu được lưu trong `reservations` với trạng thái ban đầu phù hợp.
5.  Reader theo dõi hoặc hủy yêu cầu của chính mình theo trạng thái cho phép.
6.  Admin/Librarian duyệt, từ chối hoặc hoàn tất yêu cầu.
7.  Khi hoàn tất, hệ thống liên kết bản sao phù hợp và có thể tạo phiếu mượn theo nghiệp vụ.

Đặt trước và mượn sách là hai nghiệp vụ có liên quan nhưng không đồng nhất.

### 3.7. Quy trình mượn và trả

1.  Admin/Librarian chọn Reader và bản sao sách đủ điều kiện.
2.  Backend tạo phiếu mượn trong `borrowrecords`.
3.  Bản sao được cập nhật trạng thái `borrowed`.
4.  Reader xem phiếu mượn và hạn trả trên Mobile.
5.  Khi nhận sách trả, nhân viên thực hiện thao tác trả.
6.  Backend cập nhật `returnDate`, trạng thái phiếu mượn và trạng thái bản sao.

### 3.8. Quy trình gia hạn

1.  Reader chọn phiếu mượn còn hiệu lực và nhập hạn trả mới đề xuất.
2.  Backend tạo yêu cầu trong `renewalrequests`.
3.  Admin/Librarian xem và xử lý yêu cầu.
4.  Nếu duyệt, Backend cập nhật hạn trả của phiếu mượn theo quy tắc nghiệp vụ.
5.  Nếu từ chối, hạn trả hiện tại được giữ nguyên và trạng thái yêu cầu được cập nhật.

### 3.9. Trạng thái nghiệp vụ

**Trạng thái bản sao sách (`bookcopies.status`):**

| Giá trị       | Ý nghĩa        |
|:--------------|:---------------|
| `available`   | Có sẵn         |
| `reserved`    | Được đặt trước |
| `borrowed`    | Đang được mượn |
| `maintenance` | Đang bảo trì   |
| `lost`        | Bị mất         |

**Trạng thái phiếu mượn (`borrowrecords.status`):**

| Giá trị    | Ý nghĩa   |
|:-----------|:----------|
| `active`   | Đang mượn |
| `returned` | Đã trả    |

**Trạng thái đặt trước (`reservations.status`):**

`pending`, `approved`, `rejected`, `cancelled`, `fulfilled`.

**Trạng thái yêu cầu gia hạn (`renewalrequests.status`):**

`pending`, `processing`, `approved`, `rejected`, `cancelled`.

Việc chuyển trạng thái phải do Backend kiểm tra. Client không được tự quyết định trạng thái hợp lệ chỉ bằng cách gửi giá trị tùy ý.

## 4. Chức năng Website và wireframe

### 4.1. Website

Website sử dụng HTML, CSS và JavaScript, được phục vụ thông qua Express Static tại `/website/`. Giao diện theo phong cách Dark Gold, có bố cục responsive.

| Trang/chức năng    | Vai trò                         | Nội dung                                            |
|:-------------------|:--------------------------------|:----------------------------------------------------|
| Đăng nhập          | Admin, Librarian                | Xác thực tài khoản nhân viên                        |
| Dashboard          | Admin, Librarian                | Thống kê tổng quan thư viện                         |
| Quản lý sách       | Admin, Librarian                | Tìm kiếm, xem, thêm, sửa; xóa theo quyền            |
| Quản lý bản sao    | Admin, Librarian                | Xem, tạo, cập nhật và quản lý trạng thái bản sao    |
| Quản lý người dùng | Admin; Librarian xem theo quyền | Danh sách, chi tiết và quản lý tài khoản theo quyền |
| Quản lý mượn – trả | Admin, Librarian                | Tạo phiếu mượn, xem và xử lý trả sách               |
| Quản lý đặt trước  | Admin, Librarian                | Xem, duyệt, từ chối, hoàn tất yêu cầu               |
| Quản lý gia hạn    | Admin, Librarian                | Xem và phê duyệt/từ chối yêu cầu                    |

### 4.2. Wireframe Website – Admin/Librarian

``` text
+------------------------------------------------------+
| LIBRARY SERVICE                 Tài khoản | Đăng xuất |
+----------------------+-------------------------------+
| Dashboard            | Tổng quan thư viện             |
| Books                | [Sách] [Bản sao] [Đang mượn]   |
| Book Copies          | [Đặt trước] [Gia hạn]          |
| Users                |                               |
| Borrow Records       | Hoạt động gần đây              |
| Reservations         | Danh sách / trạng thái         |
| Renewals             |                               |
+----------------------+-------------------------------+
```

### 4.3. Luồng điều hướng Website

``` text
Login
  |
  v
Dashboard
  +--> Books
  |      +--> Add Book
  |      +--> Edit Book
  |
  +--> Book Copies
  |      +--> Add Copy
  |      +--> Update Copy Status
  |
  +--> Users
  |
  +--> Borrow Records
  |      +--> Create Borrow
  |      +--> Return Book
  |
  +--> Reservations
  |      +--> Approve / Reject / Fulfill
  |
  +--> Renewals
         +--> Approve / Reject
```

## 5. Chức năng Mobile và wireframe

### 5.1. Tổng quan

Ứng dụng được xây dựng bằng React Native và Expo. Ứng dụng hỗ trợ điều hướng theo vai trò Admin, Librarian và Reader. Các màn hình dùng chung component, context, navigation và service gọi API.

| Nhóm màn hình   | Màn hình/chức năng                   | Mô tả                                      |
|:----------------|:-------------------------------------|:-------------------------------------------|
| Xác thực        | LoginScreen                          | Đăng nhập                                  |
| Trang chủ       | Home/Dashboard                       | Hiển thị nội dung theo vai trò             |
| Sách            | BooksScreen                          | Danh sách và tìm kiếm sách                 |
| Sách            | BookDetailScreen                     | Chi tiết sách và thao tác phù hợp quyền    |
| Mượn            | MyBorrowsScreen                      | Theo dõi phiếu mượn và hạn trả             |
| Đặt trước       | MyReservationsScreen                 | Theo dõi/hủy yêu cầu đặt trước             |
| Tài khoản       | ProfileScreen                        | Thông tin cá nhân và đăng xuất             |
| Reader          | Reading List/Favorites               | Lưu danh sách đọc và sách yêu thích cục bộ |
| Admin/Librarian | Các màn hình quản trị theo navigator | Quản lý các nghiệp vụ được phân quyền      |

### 5.2. Wireframe Mobile – Reader

``` text
+--------------------------------+
| LIBRARY SERVICE                |
| Xin chào, Reader               |
+--------------------------------+
| Khám phá kho sách              |
| [Tìm kiếm sách..............]  |
|                                |
| [Danh sách sách]               |
| [Chi tiết sách]                |
|                                |
| [Phiếu mượn của tôi]           |
| [Yêu cầu đặt trước]            |
| [Reading List / Favorites]     |
| [Thông tin cá nhân]            |
+--------------------------------+
| Home | Books | Activity | User |
+--------------------------------+
```

### 5.3. Luồng điều hướng Mobile

``` text
Login
  |
  +--> Admin Navigator
  |       +--> Dashboard
  |       +--> Books / Book Copies
  |       +--> Users
  |       +--> Borrow Records
  |       +--> Requests
  |
  +--> Librarian Navigator
  |       +--> Dashboard
  |       +--> Books / Book Copies
  |       +--> Borrow Records
  |       +--> Reservations / Renewals
  |
  +--> Reader Navigator
          +--> Home
          +--> Books --> Book Detail
          |                +--> Reservation
          +--> My Borrows
          +--> My Reservations
          +--> Reading List / Favorites
          +--> Profile
```

### 5.4. Component, Props, State và Hooks

- `CustomButton`: component nút thao tác dùng chung.
- `CustomInput`: component nhập liệu dùng chung.
- `AuthContext`: quản lý trạng thái xác thực và thông tin tài khoản.
- `ThemeContext`: quản lý giao diện và màu sắc.
- `AppNavigator` và các navigator theo vai trò: điều hướng màn hình.
- `ScreenFeedback`: hỗ trợ hiển thị phản hồi/trạng thái giao diện.
- Các màn hình sử dụng state và hooks để quản lý dữ liệu, loading, lỗi và thao tác người dùng.
- `services/api.js`: tập trung xử lý request đến Backend.
- `constants/theme.js`: cấu hình màu sắc và giao diện.

### 5.5. Trạng thái giao diện

Các màn hình gọi API cần xử lý phù hợp những trạng thái sau:

- Loading: đang tải dữ liệu hoặc đang gửi thao tác.
- Success: thao tác hoàn tất và giao diện được cập nhật.
- Empty: API trả về danh sách rỗng.
- Error: API trả lỗi hoặc dữ liệu không hợp lệ.
- Offline/Network error: không kết nối được máy chủ; hiển thị thông báo thay vì làm ứng dụng bị thoát.

### 5.6. Tính năng thiết bị và lưu trữ cục bộ

- Android/iOS sử dụng `expo-secure-store` để lưu phiên đăng nhập/token.
- Expo Web sử dụng AsyncStorage làm phương án tương thích.
- Reading List và Favorites được lưu cục bộ bằng AsyncStorage.
- `expo-notifications` được dùng để đặt thông báo cục bộ nhắc hạn trả sách lúc 08:00, trước hạn một ngày và đúng ngày hạn cho các phiếu đang mượn.
- Thông báo cục bộ không thay thế dữ liệu phiếu mượn trên Backend.

## 6. Công nghệ sử dụng

| Thành phần         | Công nghệ               |
|:-------------------|:------------------------|
| Runtime Backend    | Node.js                 |
| Web framework      | Express.js              |
| ODM                | Mongoose                |
| Database           | MongoDB / MongoDB Atlas |
| Authentication     | JWT                     |
| Password hashing   | bcryptjs                |
| Website            | HTML, CSS, JavaScript   |
| Mobile             | React Native, Expo      |
| Navigation         | React Navigation        |
| Secure storage     | expo-secure-store       |
| Local storage      | AsyncStorage            |
| Local notification | expo-notifications      |
| API testing        | Postman Collection      |
| Source control     | Git, GitHub             |
| Deployment         | Render                  |
| Android build      | Expo EAS Build          |

## 7. Thiết kế cơ sở dữ liệu MongoDB

**Database:** `library_service`

Hệ thống có 6 collection tương ứng với các Mongoose Model. Trong đó `users` là collection tài khoản; các collection nghiệp vụ gồm `books`, `bookcopies`, `borrowrecords`, `reservations`, `renewalrequests`.

### 7.1. Collection `users`

**Model:** `User.js`

| Trường      | Kiểu     | Mô tả                              |
|:------------|:---------|:-----------------------------------|
| `_id`       | ObjectId | Khóa chính                         |
| `name`      | String   | Họ tên, bắt buộc                   |
| `email`     | String   | Email, duy nhất, bắt buộc          |
| `password`  | String   | Mật khẩu đã được băm trước khi lưu |
| `role`      | String   | `admin`, `librarian`, `reader`     |
| `phone`     | String   | Số điện thoại                      |
| `address`   | String   | Địa chỉ                            |
| `createdAt` | Date     | Ngày tạo                           |
| `updatedAt` | Date     | Ngày cập nhật                      |

Email được chuẩn hóa và kiểm tra tính hợp lệ. Không trả trường mật khẩu trong response gửi cho Client.

### 7.2. Collection `books`

**Model:** `Book.js`

| Trường        | Kiểu     | Mô tả              |
|:--------------|:---------|:-------------------|
| `_id`         | ObjectId | Khóa chính         |
| `title`       | String   | Tên sách, bắt buộc |
| `author`      | String   | Tác giả, bắt buộc  |
| `category`    | String   | Thể loại, bắt buộc |
| `publisher`   | String   | Nhà xuất bản       |
| `publishYear` | Number   | Năm xuất bản       |
| `description` | String   | Mô tả sách         |
| `coverImage`  | String   | Đường dẫn ảnh bìa  |
| `createdAt`   | Date     | Ngày tạo           |
| `updatedAt`   | Date     | Ngày cập nhật      |

### 7.3. Collection `bookcopies`

**Model:** `BookCopy.js`

| Trường      | Kiểu     | Mô tả                |
|:------------|:---------|:---------------------|
| `_id`       | ObjectId | Khóa chính           |
| `bookId`    | ObjectId | Tham chiếu `books`   |
| `copyCode`  | String   | Mã bản sao, duy nhất |
| `status`    | String   | Trạng thái bản sao   |
| `createdAt` | Date     | Ngày tạo             |
| `updatedAt` | Date     | Ngày cập nhật        |

Các trạng thái: `available`, `reserved`, `borrowed`, `maintenance`, `lost`.

### 7.4. Collection `borrowrecords`

**Model:** `BorrowRecord.js`

| Trường       | Kiểu     | Mô tả                    |
|:-------------|:---------|:-------------------------|
| `_id`        | ObjectId | Khóa chính               |
| `userId`     | ObjectId | Tham chiếu `users`       |
| `bookCopyId` | ObjectId | Tham chiếu `bookcopies`  |
| `borrowDate` | Date     | Ngày mượn                |
| `dueDate`    | Date     | Hạn trả                  |
| `returnDate` | Date     | Ngày trả, có thể null    |
| `status`     | String   | `active` hoặc `returned` |
| `createdAt`  | Date     | Ngày tạo                 |
| `updatedAt`  | Date     | Ngày cập nhật            |

Hạn trả phải phù hợp với ngày mượn; ngày trả không được trước ngày mượn.

### 7.5. Collection `reservations`

**Model:** `Reservation.js`

| Trường        | Kiểu     | Mô tả                                |
|:--------------|:---------|:-------------------------------------|
| `_id`         | ObjectId | Khóa chính                           |
| `userId`      | ObjectId | Tham chiếu `users`                   |
| `bookId`      | ObjectId | Tham chiếu `books`                   |
| `bookCopyId`  | ObjectId | Tham chiếu `bookcopies`, có thể null |
| `status`      | String   | Trạng thái yêu cầu                   |
| `processedAt` | Date     | Thời điểm xử lý                      |
| `createdAt`   | Date     | Ngày tạo                             |
| `updatedAt`   | Date     | Ngày cập nhật                        |

Trạng thái: `pending`, `approved`, `rejected`, `cancelled`, `fulfilled`.

### 7.6. Collection `renewalrequests`

**Model:** `RenewalRequest.js`

| Trường             | Kiểu     | Mô tả                      |
|:-------------------|:---------|:---------------------------|
| `_id`              | ObjectId | Khóa chính                 |
| `borrowRecordId`   | ObjectId | Tham chiếu `borrowrecords` |
| `userId`           | ObjectId | Tham chiếu `users`         |
| `requestedDueDate` | Date     | Hạn trả mới đề xuất        |
| `status`           | String   | Trạng thái yêu cầu         |
| `processedAt`      | Date     | Thời điểm xử lý            |
| `createdAt`        | Date     | Ngày tạo                   |
| `updatedAt`        | Date     | Ngày cập nhật              |

Trạng thái: `pending`, `processing`, `approved`, `rejected`, `cancelled`.

### 7.7. Quan hệ giữa các collection

``` text
User 1 -------- n BorrowRecord n -------- 1 BookCopy n -------- 1 Book
  |                                                        |
  +-------- n Reservation n -------- 1 Book                |
  |                 |                                      |
  |                 +--------------- 0..1 BookCopy         |
  |
  +-------- n RenewalRequest n -------- 1 BorrowRecord
```

- Một User có thể có nhiều BorrowRecord.
- Một User có thể có nhiều Reservation.
- Một User có thể có nhiều RenewalRequest.
- Một Book có thể có nhiều BookCopy.
- Một Book có thể có nhiều Reservation.
- Một BookCopy có thể xuất hiện trong lịch sử BorrowRecord và có thể được liên kết với Reservation.
- Một BorrowRecord có thể có các RenewalRequest.

### 7.8. Validation và nguyên tắc dữ liệu

- Kiểm tra ObjectId trước khi truy vấn tài nguyên theo ID.
- Kiểm tra tài nguyên tham chiếu tồn tại trước khi tạo liên kết.
- Email phải hợp lệ và không trùng.
- Mã bản sao phải tuân thủ tính duy nhất theo Model.
- `publishYear` phải là năm hợp lệ theo quy tắc Backend.
- Hạn trả và ngày trả phải phù hợp với ngày mượn.
- Không xóa người dùng còn lịch sử mượn, đặt trước hoặc gia hạn.
- Không xóa đầu sách khi còn lịch sử liên quan theo quy tắc Backend.
- Không xóa bản sao đang mượn hoặc đang được đặt trước.
- Backend kiểm soát chuyển trạng thái; Client không được tự gán trạng thái tùy ý.
- Mật khẩu chỉ lưu dưới dạng đã băm; không đưa mật khẩu vào response.

## 8. Kiến trúc hệ thống và tổ chức mã nguồn

### 8.1. Kiến trúc tổng thể

``` text
+--------------------------+       +--------------------------+
|         WEBSITE          |       |          MOBILE          |
| HTML / CSS / JavaScript  |       | React Native / Expo      |
| Admin / Librarian        |       | Admin / Librarian/Reader |
+------------+-------------+       +-------------+------------+
             |                                   |
             +----------------+------------------+
                              |
                       HTTPS / JSON / JWT
                              |
                    +---------v----------+
                    |       BACKEND      |
                    |    Node.js         |
                    |    Express.js      |
                    +---------+----------+
                              |
                    +---------v----------+
                    | Routes / Middleware|
                    | Controllers        |
                    | Mongoose Models    |
                    +---------+----------+
                              |
                    +---------v----------+
                    |      MongoDB       |
                    |   library_service  |
                    +--------------------+
```

Website và Mobile không truy cập MongoDB trực tiếp. Hai Client gửi request đến cùng Backend; Backend xác thực, kiểm tra quyền, xử lý nghiệp vụ và đọc/ghi MongoDB.

### 8.2. Mô hình MVC

- **Model:** định nghĩa cấu trúc và thao tác dữ liệu MongoDB bằng Mongoose.
- **View:** Website HTML/CSS/JavaScript và giao diện React Native.
- **Controller:** tiếp nhận request, gọi Model và trả response.
- **Routes:** khai báo endpoint và gắn middleware/controller.
- **Middleware:** xác thực JWT, kiểm tra vai trò và các điều kiện request.
- **Config:** cấu hình kết nối cơ sở dữ liệu và môi trường.

### 8.3. Luồng xử lý ví dụ

Ví dụ nhân viên tạo đầu sách:

``` text
Website nhập thông tin
        |
        v
JavaScript kiểm tra dữ liệu cơ bản
        |
        v
Gửi POST /api/books
        |
        v
Express Route
        |
        v
authMiddleware -> roleMiddleware
        |
        v
bookController
        |
        v
Book Model (Mongoose)
        |
        v
MongoDB lưu dữ liệu
        |
        v
Backend trả JSON + HTTP 201
        |
        v
Website cập nhật danh sách và thông báo
```

UI chịu trách nhiệm hiển thị và gửi yêu cầu. Backend chịu trách nhiệm xác thực, phân quyền, kiểm tra dữ liệu và quy tắc nghiệp vụ.

### 8.4. Xác thực và bảo mật

- Mật khẩu được băm bằng `bcryptjs`.
- JWT được dùng để xác thực request.
- `authMiddleware` kiểm tra token.
- `roleMiddleware` giới hạn quyền theo vai trò.
- Controller kiểm tra quyền sở hữu dữ liệu đối với các thao tác liên quan Reader.
- Không trả trường mật khẩu trong response.
- Biến môi trường và thông tin bí mật không được commit lên GitHub.
- Client lưu token theo nền tảng; không lưu mật khẩu dạng văn bản thuần.

## 9. REST API và API Contract

### 9.1. Quy ước chung

- Local Base URL: `http://localhost:5000/api`
- Production Base URL: `https://library-service-api-i422.onrender.com/api`
- Request/Response sử dụng JSON.
- `:id` là MongoDB ObjectId dạng chuỗi.
- Các API cần đăng nhập sử dụng:

``` http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

- Reader chỉ được truy cập dữ liệu thuộc tài khoản của mình theo quy tắc nghiệp vụ.
- API thành công thường trả `200 OK` hoặc `201 Created`; API cụ thể có thể trả mã khác theo Controller.
- Lỗi thường trả JSON có trường `message`.

### 9.2. Danh sách 27 API

**Authentication – 2 API**

| STT | Method | Endpoint      | Chức năng                        |
|----:|:-------|:--------------|:---------------------------------|
|   1 | POST   | `/auth/login` | Đăng nhập                        |
|   2 | GET    | `/auth/me`    | Lấy thông tin tài khoản hiện tại |

**Users – 5 API**

| STT | Method | Endpoint     | Chức năng            |
|----:|:-------|:-------------|:---------------------|
|   3 | GET    | `/users`     | Danh sách người dùng |
|   4 | POST   | `/users`     | Tạo người dùng       |
|   5 | GET    | `/users/:id` | Chi tiết người dùng  |
|   6 | PUT    | `/users/:id` | Cập nhật người dùng  |
|   7 | DELETE | `/users/:id` | Xóa người dùng       |

**Books – 5 API**

| STT | Method | Endpoint     | Chức năng                       |
|----:|:-------|:-------------|:--------------------------------|
|   8 | GET    | `/books`     | Danh sách, tìm kiếm và lọc sách |
|   9 | GET    | `/books/:id` | Chi tiết sách                   |
|  10 | POST   | `/books`     | Thêm sách                       |
|  11 | PUT    | `/books/:id` | Cập nhật sách                   |
|  12 | DELETE | `/books/:id` | Xóa sách                        |

**Book Copies – 4 API**

| STT | Method | Endpoint           | Chức năng         |
|----:|:-------|:-------------------|:------------------|
|  13 | GET    | `/book-copies`     | Danh sách bản sao |
|  14 | POST   | `/book-copies`     | Thêm bản sao      |
|  15 | PUT    | `/book-copies/:id` | Cập nhật bản sao  |
|  16 | DELETE | `/book-copies/:id` | Xóa bản sao       |

**Borrow Records – 4 API**

| STT | Method | Endpoint                     | Chức năng            |
|----:|:-------|:-----------------------------|:---------------------|
|  17 | GET    | `/borrow-records`            | Danh sách phiếu mượn |
|  18 | GET    | `/borrow-records/:id`        | Chi tiết phiếu mượn  |
|  19 | POST   | `/borrow-records`            | Tạo phiếu mượn       |
|  20 | PUT    | `/borrow-records/:id/return` | Xử lý trả sách       |

**Reservations – 3 API**

| STT | Method | Endpoint            | Chức năng                   |
|----:|:-------|:--------------------|:----------------------------|
|  21 | GET    | `/reservations`     | Danh sách yêu cầu đặt trước |
|  22 | POST   | `/reservations`     | Tạo yêu cầu đặt trước       |
|  23 | PUT    | `/reservations/:id` | Cập nhật/xử lý yêu cầu      |

**Renewals – 3 API**

| STT | Method | Endpoint        | Chức năng                 |
|----:|:-------|:----------------|:--------------------------|
|  24 | GET    | `/renewals`     | Danh sách yêu cầu gia hạn |
|  25 | POST   | `/renewals`     | Gửi yêu cầu gia hạn       |
|  26 | PUT    | `/renewals/:id` | Xử lý yêu cầu gia hạn     |

**Dashboard – 1 API**

| STT | Method | Endpoint     | Chức năng          |
|----:|:-------|:-------------|:-------------------|
|  27 | GET    | `/dashboard` | Thống kê tổng quan |

Tổng cộng: **27 cặp Method + Endpoint**.

### 9.3. API Contract – Authentication

| Method / Endpoint  | Đầu vào                   | Quyền        | Thành công                           |
|:-------------------|:--------------------------|:-------------|:-------------------------------------|
| `POST /auth/login` | Body: `email`, `password` | Công khai    | `200`: message, token, user          |
| `GET /auth/me`     | JWT                       | Đã đăng nhập | `200`: thông tin người dùng hiện tại |

Request mẫu:

``` json
{
  "email": "reader@library.local",
  "password": "<READER_PASSWORD>"
}
```

Response minh họa:

``` json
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

### 9.4. API Contract – Users

| Method / Endpoint   | Đầu vào                                               | Quyền            | Thành công                 |
|:--------------------|:------------------------------------------------------|:-----------------|:---------------------------|
| `GET /users`        | Không có                                              | Admin, Librarian | `200`: danh sách           |
| `POST /users`       | `name, email, password, role, phone, address`         | Admin            | `201`: người dùng mới      |
| `GET /users/:id`    | Path: `id`                                            | Admin, Librarian | `200`: chi tiết            |
| `PUT /users/:id`    | Path: `id`; body: `name, email, role, phone, address` | Admin            | `200`: người dùng cập nhật |
| `DELETE /users/:id` | Path: `id`                                            | Admin            | `200`: thông báo xóa       |

Request tạo người dùng:

``` json
{
  "name": "Nguyen Van An",
  "email": "reader@example.com",
  "password": "<NEW_USER_PASSWORD>",
  "role": "reader",
  "phone": "0900000000",
  "address": "Nha Trang"
}
```

Response không được chứa trường mật khẩu.

### 9.5. API Contract – Books

| Method / Endpoint   | Đầu vào                                                                    | Quyền            | Thành công           |
|:--------------------|:---------------------------------------------------------------------------|:-----------------|:---------------------|
| `GET /books`        | Query: `search`, `category`                                                | Đã đăng nhập     | `200`: danh sách     |
| `GET /books/:id`    | Path: `id`                                                                 | Đã đăng nhập     | `200`: chi tiết      |
| `POST /books`       | `title, author, category, publisher, publishYear, description, coverImage` | Admin, Librarian | `201`: sách mới      |
| `PUT /books/:id`    | Path: `id`; các trường sách cần cập nhật                                   | Admin, Librarian | `200`: sách cập nhật |
| `DELETE /books/:id` | Path: `id`                                                                 | Admin            | `200`: thông báo xóa |

Request tạo sách:

``` json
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

### 9.6. API Contract – Book Copies

| Method / Endpoint         | Đầu vào                    | Quyền            | Thành công                                          |
|:--------------------------|:---------------------------|:-----------------|:----------------------------------------------------|
| `GET /book-copies`        | Query: `status`, `bookId`  | Đã đăng nhập     | `200`: danh sách bản sao                            |
| `POST /book-copies`       | `bookId, copyCode`         | Admin, Librarian | `201`: bản sao mới                                  |
| `PUT /book-copies/:id`    | Path: `id`; body: `status` | Admin, Librarian | `200`: bản sao cập nhật                             |
| `DELETE /book-copies/:id` | Path: `id`                 | Admin            | `200`: thông báo xóa; `409` nếu đang mượn/đặt trước |

Request tạo bản sao:

``` json
{
  "bookId": "<BOOK_ID>",
  "copyCode": "BOOK-001"
}
```

Trạng thái hợp lệ: `available`, `reserved`, `borrowed`, `maintenance`, `lost`.

### 9.7. API Contract – Borrow Records

| Method / Endpoint                | Đầu vào                       | Quyền                                 | Thành công                    |
|:---------------------------------|:------------------------------|:--------------------------------------|:------------------------------|
| `GET /borrow-records`            | Query: `userId`, `status`     | Đã đăng nhập; Reader chỉ xem của mình | `200`: danh sách              |
| `GET /borrow-records/:id`        | Path: `id`                    | Đã đăng nhập; Reader chỉ xem của mình | `200`: chi tiết               |
| `POST /borrow-records`           | `userId, bookCopyId, dueDate` | Admin, Librarian                      | `201`: phiếu mượn mới         |
| `PUT /borrow-records/:id/return` | Path: `id`                    | Admin, Librarian                      | `200`: phiếu mượn sau khi trả |

Request tạo phiếu mượn:

``` json
{
  "userId": "<USER_ID>",
  "bookCopyId": "<BOOK_COPY_ID>",
  "dueDate": "2027-02-05"
}
```

Trạng thái phiếu mượn: `active`, `returned`.

### 9.8. API Contract – Reservations

| Method / Endpoint       | Đầu vào                                                      | Quyền                                                     | Thành công               |
|:------------------------|:-------------------------------------------------------------|:----------------------------------------------------------|:-------------------------|
| `GET /reservations`     | Query: `userId`, `status`                                    | Đã đăng nhập; Reader chỉ xem của mình                     | `200`: danh sách         |
| `POST /reservations`    | `bookId`                                                     | Reader                                                    | `201`: yêu cầu mới       |
| `PUT /reservations/:id` | Path: `id`; body: `status`, có thể có `dueDate` khi hoàn tất | Reader sở hữu yêu cầu hoặc Admin/Librarian theo nghiệp vụ | `200`: yêu cầu sau xử lý |

Request tạo đặt trước:

``` json
{
  "bookId": "<BOOK_ID>"
}
```

Trạng thái: `pending`, `approved`, `rejected`, `cancelled`, `fulfilled`.

Reader chỉ được hủy yêu cầu của mình trong trạng thái Backend cho phép. Admin/Librarian xử lý duyệt, từ chối hoặc hoàn tất theo trạng thái hiện tại.

### 9.9. API Contract – Renewals

| Method / Endpoint   | Đầu vào                            | Quyền                                 | Thành công               |
|:--------------------|:-----------------------------------|:--------------------------------------|:-------------------------|
| `GET /renewals`     | Query: `userId`, `status`          | Đã đăng nhập; Reader chỉ xem của mình | `200`: danh sách         |
| `POST /renewals`    | `borrowRecordId, requestedDueDate` | Reader                                | `201`: yêu cầu mới       |
| `PUT /renewals/:id` | Path: `id`; body: `status`         | Admin, Librarian                      | `200`: yêu cầu sau xử lý |

Request gửi yêu cầu gia hạn:

``` json
{
  "borrowRecordId": "<BORROW_RECORD_ID>",
  "requestedDueDate": "2027-02-05"
}
```

Trạng thái xử lý: `approved`, `rejected`; yêu cầu mới có trạng thái ban đầu `pending`.

### 9.10. API Contract – Dashboard

| Method / Endpoint | Đầu vào  | Quyền            | Thành công                |
|:------------------|:---------|:-----------------|:--------------------------|
| `GET /dashboard`  | Không có | Admin, Librarian | `200`: thống kê tổng quan |

Các trường thống kê gồm:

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

### 9.11. Mã HTTP và xử lý lỗi

| HTTP | Ý nghĩa               | Trường hợp                                                         |
|-----:|:----------------------|:-------------------------------------------------------------------|
|  200 | OK                    | Truy vấn, cập nhật hoặc xử lý thành công                           |
|  201 | Created               | Tạo tài nguyên thành công                                          |
|  400 | Bad Request           | Thiếu/sai dữ liệu, ID sai định dạng hoặc tham số không hợp lệ      |
|  401 | Unauthorized          | Chưa đăng nhập, token thiếu/hết hạn/không hợp lệ                   |
|  403 | Forbidden             | Đã đăng nhập nhưng không đủ quyền hoặc truy cập dữ liệu người khác |
|  404 | Not Found             | Không tìm thấy tài nguyên hoặc endpoint                            |
|  409 | Conflict              | Dữ liệu trùng hoặc thao tác xung đột với trạng thái/lịch sử        |
|  500 | Internal Server Error | Lỗi xử lý phía máy chủ                                             |

Response lỗi minh họa:

``` json
{
  "message": "Error message"
}
```

Mã lỗi cụ thể và nội dung response cần đối chiếu với từng Controller khi kiểm thử.

## 10. Cấu trúc thư mục dự án

``` text
FinalExam/
|
+-- backend/
|   +-- config/
|   |   +-- db.js
|   +-- controllers/
|   +-- middleware/
|   +-- models/
|   |   +-- Book.js
|   |   +-- BookCopy.js
|   |   +-- BorrowRecord.js
|   |   +-- RenewalRequest.js
|   |   +-- Reservation.js
|   |   +-- User.js
|   +-- routes/
|   +-- scripts/
|   +-- server.js
|   +-- package.json
|
+-- website/
|   +-- css/
|   +-- js/
|   +-- pages/
|   +-- reader/
|   +-- index.html
|
+-- mobile/
|   +-- components/
|   +-- constants/
|   +-- context/
|   +-- navigation/
|   +-- screens/
|   +-- services/
|   +-- App.js
|   +-- app.json
|   +-- eas.json
|   +-- package.json
|
+-- screenshots/
+-- DOC.md
+-- README.md
+-- Library Service API.postman_collection.json
```

Cấu trúc trên là sơ đồ các thư mục và tệp chính; một số thư mục có các tệp con khác không liệt kê hết.

## 11. Cài đặt và chạy dự án

### 11.1. Yêu cầu môi trường

- Node.js và npm.
- MongoDB Server cục bộ hoặc MongoDB Atlas.
- Git.
- Trình duyệt hiện đại.
- Expo CLI thông qua `npx`.
- Android Studio/Android Emulator hoặc thiết bị Android nếu cần chạy Android.
- Tài khoản Expo và EAS CLI nếu cần build APK.

### 11.2. Cài đặt Backend

Mở CMD tại thư mục dự án:

``` cmd
cd C:\Users\Admin\Downloads\FinalExam\backend
npm install
```

Tạo file `.env` trong thư mục `backend` và cấu hình theo `.env.example`:

``` env
PORT=5000
MONGODB_URI=<YOUR_MONGODB_CONNECTION_STRING>
JWT_SECRET=<YOUR_LONG_RANDOM_SECRET>
JWT_EXPIRES_IN=1d
```

Không đưa `.env` thật lên GitHub. Không chia sẻ URI MongoDB, JWT secret hoặc mật khẩu tài khoản.

Khởi chạy Backend:

``` cmd
npm run dev
```

Backend local:

``` text
http://localhost:5000
```

API local:

``` text
http://localhost:5000/api
```

### 11.3. Khởi chạy Website

Sau khi Backend hoạt động, mở trình duyệt:

``` text
http://localhost:5000/website/
```

Website được phục vụ bởi Express Static và gọi các API của Backend.

### 11.4. Khởi chạy Mobile

Mở CMD mới:

``` cmd
cd C:\Users\Admin\Downloads\FinalExam\mobile
npm install
```

Sao chép `mobile/.env.example` thành `mobile/.env`, sau đó cấu hình API Base URL phù hợp.

Chạy Expo Web:

``` cmd
npx expo start --web
```

Chạy trên Android:

``` cmd
npx expo start --android
```

Khi chạy trên điện thoại thật, không dùng `localhost` để trỏ về máy tính. Có thể dùng IP LAN của máy tính đang chạy Backend hoặc URL Backend đã deploy. APK preview/production sử dụng URL HTTPS đã cấu hình trong EAS profile.

### 11.5. Build APK bằng EAS

``` cmd
npm install -g eas-cli
eas login
eas build --platform android --profile preview
```

Thông tin build được ghi nhận trong dự án:

- EAS Build ID: `fed6c58f-a578-47e4-b1c7-d4e1d183ad25`
- Android Application ID: `com.voduyanh.mobile`
- Kết quả build: thành công.
- Tình trạng cài đặt và kiểm thử APK EAS mới nhất trên Android thật: đang chờ thực hiện tại thời điểm cập nhật tài liệu.

## 12. Kế hoạch thực hiện và kiểm thử

### 12.1. Kế hoạch theo giai đoạn

| Giai đoạn                       | Công việc                                                                   | Kết quả                                          |
|:--------------------------------|:----------------------------------------------------------------------------|:-------------------------------------------------|
| 1\. Phân tích và thiết kế       | Phân tích bài toán, vai trò, nghiệp vụ, thiết kế collection và API Contract | Có thiết kế dữ liệu, chức năng và API            |
| 2\. Xây dựng Backend và Website | Xây dựng MVC, xác thực, phân quyền, API và giao diện quản trị               | Backend và Website thực hiện các nghiệp vụ chính |
| 3\. Xây dựng Mobile và tích hợp | Xây dựng màn hình, component, navigation, services; kết nối REST API        | Mobile sử dụng chung Backend và dữ liệu          |
| 4\. Kiểm thử và nghiệm thu      | Kiểm tra API, quyền, tích hợp, giao diện; deploy HTTPS và build APK         | Có Postman Collection, URL triển khai và APK     |

### 12.2. Kiểm thử Backend đã được thực hiện

Các nội dung đã được kiểm tra trong quá trình phát triển:

- Kết nối MongoDB.
- Đăng nhập và xác thực JWT.
- Kiểm tra quyền theo vai trò.
- Kiểm tra email trùng.
- Kiểm tra thao tác người dùng.
- Kiểm tra quyền sở hữu dữ liệu.
- Kiểm tra đặt trước và hoàn tất đặt trước.
- Kiểm tra quy trình mượn và trả sách.
- Kiểm tra yêu cầu gia hạn được duyệt và bị từ chối.
- Kiểm tra dữ liệu Dashboard.

### 12.3. Kiểm thử Website đã được thực hiện

- Đăng nhập tài khoản nhân viên.
- Hiển thị Dashboard.
- Tra cứu và quản lý sách.
- Quản lý bản sao sách.
- Quản lý người đọc.
- Theo dõi mượn – trả.
- Xử lý đặt trước.
- Xử lý gia hạn.
- Kiểm tra chuyển đổi giao diện sáng/tối và trạng thái giao diện theo phiên bản đã triển khai.

### 12.4. Kiểm thử Mobile đã được thực hiện

Các chức năng đã được xây dựng và kiểm tra trên Expo Web:

- Đăng nhập và điều hướng theo vai trò.
- Hiển thị giao diện tương ứng Admin, Librarian và Reader.
- Tìm kiếm sách từ Backend.
- Xem chi tiết sách.
- Gửi và hủy yêu cầu đặt trước.
- Theo dõi phiếu mượn.
- Gửi yêu cầu gia hạn.
- Xem thông tin cá nhân.
- Quản lý Reading List và Favorites.
- Kiểm tra dữ liệu trả về từ API.
- Xử lý thông báo lỗi khi không kết nối được máy chủ.

### 12.5. Kiểm thử Android

Phiên bản APK trước đây đã được cài đặt và kiểm tra trên thiết bị Android:

- Cài đặt APK và đăng nhập bằng tài khoản Reader.
- Kiểm tra quyền truy cập theo phiên bản ứng dụng tại thời điểm đó.
- Ngắt Wi-Fi để kiểm tra tình huống mất mạng.
- Ứng dụng hiển thị thông báo không thể kết nối máy chủ và không bị thoát.
- Bật lại mạng và tải lại dữ liệu.

**Lưu ý:** các kết quả trên thuộc phiên bản APK trước. APK EAS mới nhất đã build thành công nhưng chưa được cài đặt và kiểm thử lại trên Android thật tại thời điểm cập nhật tài liệu.

### 12.6. Bảng kịch bản kiểm thử nghiệm thu

Bảng dưới đây là checklist kiểm thử cho lần nghiệm thu cuối. Chỉ điền PASS khi đã thực hiện và có kết quả thực tế; nếu chưa thực hiện, giữ trạng thái CHƯA KIỂM TRA.

| Mã  | Tình huống                  | Các bước thực hiện                                                     | Kết quả mong đợi                                     | Trạng thái                                                                |
|:----|:----------------------------|:-----------------------------------------------------------------------|:-----------------------------------------------------|:--------------------------------------------------------------------------|
| T01 | Đăng nhập chung             | Dùng cùng tài khoản hợp lệ đăng nhập trên các nền tảng được hỗ trợ     | Backend trả đúng user/role; điều hướng đúng quyền    | Đã kiểm tra một phần; cần xác nhận lại trên APK mới                       |
| T02 | Website → Mobile            | Nhân viên thêm sách/bản sao trên Website; mở lại danh sách trên Mobile | Mobile đọc được dữ liệu mới từ API chung             | Cần ghi nhận kết quả lần nghiệm thu                                       |
| T03 | Mobile → Website            | Reader gửi yêu cầu đặt trước/gia hạn; nhân viên tải lại trang quản lý  | Website thấy dữ liệu mới sau khi tải lại             | Cần ghi nhận kết quả lần nghiệm thu                                       |
| T04 | Dữ liệu không hợp lệ        | Gửi request thiếu trường bắt buộc hoặc sai định dạng                   | Backend trả lỗi phù hợp; không ghi dữ liệu sai       | Đã kiểm tra các trường hợp trong quá trình phát triển; bổ sung log nếu có |
| T05 | Truy cập dữ liệu người khác | Reader A thử xem phiếu mượn của Reader B                               | Backend từ chối truy cập, dữ liệu không bị lộ        | Đã có request kiểm tra quyền trong Postman Collection                     |
| T06 | Mất mạng Mobile             | Tắt mạng, tải dữ liệu hoặc thao tác gọi API                            | Có thông báo lỗi, ứng dụng không crash               | Đã kiểm tra trên APK trước                                                |
| T07 | Mượn và trả sách            | Nhân viên tạo phiếu mượn, sau đó xử lý trả                             | Phiếu mượn và trạng thái bản sao được cập nhật       | Đã kiểm tra trong quá trình phát triển                                    |
| T08 | Đặt trước                   | Reader tạo yêu cầu; nhân viên xử lý yêu cầu                            | Trạng thái yêu cầu được cập nhật đúng                | Đã kiểm tra trong quá trình phát triển                                    |
| T09 | Gia hạn                     | Reader gửi yêu cầu; nhân viên duyệt hoặc từ chối                       | Hạn trả chỉ thay đổi khi được duyệt                  | Đã kiểm tra trong quá trình phát triển                                    |
| T10 | Lưu dữ liệu cục bộ          | Thêm sách vào Reading List/Favorites, đóng và mở lại ứng dụng          | Dữ liệu cục bộ vẫn được lưu theo cơ chế của ứng dụng | Cần xác nhận trên APK mới                                                 |
| T11 | APK mới và HTTPS            | Cài APK EAS mới nhất, đăng nhập và gọi API production                  | APK chạy được, không phụ thuộc localhost             | Chưa kiểm tra trên Android thật                                           |

### 12.7. Kiểm thử Postman

File `Library Service API.postman_collection.json` nằm ở thư mục gốc repository và có thể import trực tiếp vào Postman.

- Biến `baseUrl` mặc định trỏ đến Backend production.
- Khi chạy local, đổi `baseUrl` thành `http://localhost:5000/api`.
- Điền biến `adminPassword` trong môi trường chạy thử; không lưu mật khẩu thật trong tài liệu công khai.
- Các request đăng nhập tự lưu token để dùng cho request tiếp theo.
- Các request tạo tài nguyên lưu ID để dùng cho các thao tác cập nhật, xóa, trả sách.
- Collection có các request kiểm tra quyền Reader truy cập dữ liệu của tài khoản khác.

Chạy bằng Newman nếu đã cài Newman và đã cung cấp biến môi trường cần thiết:

``` cmd
npx newman run "Library Service API.postman_collection.json" --env-var "baseUrl=http://localhost:5000/api" --env-var "adminPassword=<ADMIN_PASSWORD>"
```

### 12.8. Kiểm thử tích hợp hai nền tảng

Website và Mobile cùng sử dụng Backend và MongoDB. Khi một nền tảng tạo hoặc cập nhật dữ liệu qua API, nền tảng còn lại có thể nhận dữ liệu mới sau khi tải lại hoặc gọi API tương ứng.

Các luồng tích hợp cần trình diễn:

- Website thêm sách → Mobile tìm thấy sách.
- Website tạo bản sao → Backend cập nhật dữ liệu bản sao.
- Nhân viên tạo phiếu mượn → Reader xem phiếu mượn trên Mobile.
- Reader gửi yêu cầu đặt trước/gia hạn → Website hiển thị yêu cầu để nhân viên xử lý.
- Nhân viên xử lý yêu cầu → Mobile tải lại và hiển thị trạng thái mới.

## 13. Điều chỉnh thiết kế, triển khai và bàn giao

### 13.1. Một số điều chỉnh trong quá trình phát triển

| Nội dung            | Điều chỉnh/hoàn thiện                                                  |
|:--------------------|:-----------------------------------------------------------------------|
| Điều hướng Mobile   | Bổ sung navigator riêng theo vai trò Admin, Librarian và Reader        |
| Giao diện Mobile    | Hoàn thiện giao diện theo phong cách Dark Gold                         |
| Quản lý giao diện   | Bổ sung ThemeContext                                                   |
| Website             | Bổ sung Reader Portal và hoàn thiện giao diện quản trị                 |
| Lưu phiên đăng nhập | Dùng SecureStore trên Android/iOS; AsyncStorage trên Expo Web          |
| Tính năng Reader    | Bổ sung Reading List và Favorites lưu cục bộ                           |
| Nhắc hạn trả        | Bổ sung thông báo cục bộ lúc 08:00 trước hạn một ngày và đúng ngày hạn |
| Tài liệu            | Cập nhật README.md, DOC.md và Postman Collection theo phiên bản dự án  |

### 13.2. Trạng thái bàn giao

| Hạng mục                            | Trạng thái                                                                          |
|:------------------------------------|:------------------------------------------------------------------------------------|
| Backend REST API                    | Đã xây dựng và triển khai                                                           |
| MongoDB Models                      | Đã xây dựng                                                                         |
| MongoDB Atlas                       | Đã kết nối và sử dụng                                                               |
| REST API                            | 27 cặp Method + Endpoint                                                            |
| Website                             | Đã xây dựng và triển khai HTTPS                                                     |
| Mobile React Native                 | Đã xây dựng các luồng theo vai trò                                                  |
| Kiểm thử Expo Web                   | Đã thực hiện                                                                        |
| Kiểm thử Backend và nghiệp vụ chính | Đã thực hiện trong quá trình phát triển                                             |
| Kiểm thử tích hợp                   | Đã thực hiện trong quá trình phát triển; cần lưu thêm minh chứng theo từng kịch bản |
| Postman Collection                  | Đã bổ sung                                                                          |
| README.md và DOC.md                 | Đã cập nhật                                                                         |
| Ảnh chụp màn hình                   | Đã bổ sung trong thư mục `screenshots`                                              |
| APK EAS mới nhất                    | Build thành công; chờ cài đặt và kiểm thử Android thật                              |
| APK phiên bản trước                 | Đã cài đặt và kiểm thử trên thiết bị Android                                        |
| Thông báo nhắc hạn                  | Đã xây dựng thông báo cục bộ                                                        |
| Lưu token Android/iOS               | Sử dụng SecureStore                                                                 |
| Deploy HTTPS                        | Backend và Website đã triển khai                                                    |

### 13.3. Địa chỉ triển khai

- **GitHub:** https://github.com/voduyanhgalaxys4-code/FinalExam
- **Backend API:** https://library-service-api-i422.onrender.com/api
- **Website:** https://library-service-api-i422.onrender.com/website/
- **EAS Build APK:** https://expo.dev/accounts/voduyanh/projects/mobile/builds/fed6c58f-a578-47e4-b1c7-d4e1d183ad25
- **Android Application ID:** `com.voduyanh.mobile`

### 13.4. Tài khoản demo

Sử dụng tài khoản demo được cung cấp trong README hoặc môi trường seed của dự án. Không ghi mật khẩu thật hoặc bí mật triển khai trong DOC.md công khai.

### 13.5. Kịch bản demo bảo vệ

1.  Giới thiệu bài toán, mục tiêu, ba vai trò và kiến trúc hệ thống.
2.  Đăng nhập Admin/Librarian trên Website, giới thiệu Dashboard.
3.  Thêm hoặc tìm một đầu sách và xem các bản sao.
4.  Đăng nhập Reader trên Mobile, tìm sách và mở chi tiết.
5.  Trình diễn đặt trước hoặc xem phiếu mượn.
6.  Quay lại Website để nhân viên xử lý yêu cầu.
7.  Trên Mobile tải lại dữ liệu để chứng minh hai nền tảng dùng chung Backend.
8.  Dùng Postman kiểm tra API và một trường hợp phân quyền.
9.  Trình diễn thông báo lỗi khi mất mạng hoặc một trường hợp dữ liệu không hợp lệ.
10. Giới thiệu APK, GitHub, README, DOC và Postman Collection.

### 13.6. Checklist trước khi nộp

- [ ] Website và Mobile gọi chung Backend HTTPS.
- [ ] Có tối thiểu 3 collection nghiệp vụ ngoài collection users.
- [ ] Có tối thiểu 15 API; dự án hiện mô tả 27 cặp Method + Endpoint.
- [ ] Website có ít nhất 5 trang chức năng.
- [ ] Mobile có ít nhất 5 màn hình.
- [ ] Có xác thực, phân quyền và kiểm tra quyền ở Backend.
- [ ] Có kiểm thử dữ liệu lỗi, ID sai và truy cập dữ liệu người khác.
- [ ] Có kiểm thử mất mạng trên Android.
- [ ] APK EAS mới nhất đã được cài và chạy thử trên Android thật hoặc máy ảo.
- [ ] Postman Collection import và chạy được.
- [ ] README, DOC, ảnh minh chứng, URL và tài khoản demo đã đầy đủ.
- [ ] Không đưa `.env`, JWT secret, MongoDB URI hoặc mật khẩu thật lên GitHub.
- [ ] Sinh viên giải thích được luồng UI → API Service → Route → Middleware → Controller → Model → MongoDB → Response → State.

## 14. Kết luận

Library Service là hệ thống quản lý thư viện gồm Backend REST API, Website và ứng dụng Mobile React Native. Hệ thống sử dụng Node.js, Express.js, MongoDB, Mongoose, HTML, CSS, JavaScript và Expo.

Các nền tảng sử dụng chung Backend và cơ sở dữ liệu MongoDB. Hệ thống hỗ trợ quản lý người dùng, sách, bản sao, mượn – trả, đặt trước và gia hạn; đồng thời cung cấp chức năng tra cứu, theo dõi hoạt động thư viện và lưu Reading List/Favorites trên Mobile.

Dự án đã xây dựng các chức năng chính, có 27 cặp Method + Endpoint, Website và Backend đã triển khai qua HTTPS, Postman Collection đã được bổ sung. Mobile đã được kiểm tra trên Expo Web; APK Android trước đây đã được cài và kiểm tra trên thiết bị thật. APK EAS mới nhất đã build thành công và cần được cài đặt, kiểm thử lần cuối trên Android trước khi xác nhận hoàn tất toàn bộ nghiệm thu.
