const API_BASE_URL = window.location.hostname === 'localhost'
    ? 'http://localhost:5000/api'
    : `${window.location.origin}/api`;

const API_ERROR_MESSAGES = {
    'Access denied. No token provided.': 'Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.',
    'Invalid or expired token.': 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
    'Invalid token payload.': 'Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.',
    'Invalid email or password.': 'Email hoặc mật khẩu không chính xác.',
    'Email and password are required.': 'Vui lòng nhập email và mật khẩu.',
    'Book not found.': 'Không tìm thấy sách.',
    'You already have an active reservation for this book.': 'Bạn đã có yêu cầu đặt trước đang hoạt động cho sách này.',
    'You already have an active borrow record for this book.': 'Bạn đang mượn sách này, không thể đặt trước thêm.',
    'Reservation created successfully.': 'Đã gửi yêu cầu đặt trước.',
    'Reservation cancelled successfully.': 'Đã hủy yêu cầu đặt trước.',
    'A pending renewal request already exists.': 'Bạn đã có yêu cầu gia hạn đang chờ xử lý.',
    'Requested due date must be later than the current due date.': 'Ngày gia hạn phải sau hạn trả hiện tại.',
    'Renewal request created successfully.': 'Đã gửi yêu cầu gia hạn.',
    'Active borrow record not found.': 'Không tìm thấy phiếu mượn còn hiệu lực.',
    'This reservation cannot be cancelled.': 'Yêu cầu đặt trước này không thể hủy.',
    'You cannot modify another reader’s reservation.': 'Bạn không có quyền thay đổi yêu cầu của độc giả khác.',
    'You cannot view another reader’s reservations.': 'Bạn không có quyền xem yêu cầu đặt trước của độc giả khác.',
    'You cannot view another reader’s borrow records.': 'Bạn không có quyền xem phiếu mượn của độc giả khác.',
    'You cannot view another reader’s renewal requests.': 'Bạn không có quyền xem yêu cầu gia hạn của độc giả khác.'
};

function translateApiMessage(message) {
    if (!message) return 'Đã xảy ra lỗi khi kết nối máy chủ.';
    return API_ERROR_MESSAGES[message] || message;
}

function clearWebsiteSession() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
}

async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem('token');
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    if (token) headers.Authorization = `Bearer ${token}`;

    let response;
    try {
        response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers
        });
    } catch (error) {
        throw new Error('Không thể kết nối đến máy chủ. Vui lòng kiểm tra mạng và thử lại.');
    }

    let data = {};
    try {
        data = await response.json();
    } catch {
        data = {};
    }

    if (!response.ok) {
        if (response.status === 401 && token && endpoint !== '/auth/login') {
            clearWebsiteSession();
            const path = window.location.pathname;
            if (path.includes('/website/')) {
                window.location.href = path.includes('/reader/')
                    ? '../index.html'
                    : '../index.html';
            }
        }
        throw new Error(translateApiMessage(data.message));
    }

    return data;
}
