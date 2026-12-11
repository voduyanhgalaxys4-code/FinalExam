const token = localStorage.getItem('token');
const savedUser = localStorage.getItem('user');

if (!token || !savedUser) {
    window.location.href = '../index.html';
}

let currentUser = null;

try {
    currentUser = JSON.parse(savedUser);
} catch {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '../index.html';
}

if (currentUser && !['admin', 'librarian'].includes(currentUser.role)) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '../index.html';
}

if (currentUser) {
    document.getElementById('userName').textContent =
        currentUser.name || currentUser.email || 'Người dùng';

    const roleNames = {
        admin: 'Quản trị viên',
        librarian: 'Thủ thư'
    };

    document.getElementById('userRole').textContent =
        roleNames[currentUser.role] || 'Nhân viên';
}

async function loadDashboard() {
    const message = document.getElementById('dashboardMessage');

    try {
        const result = await apiRequest('/dashboard');
        const stats = result.statistics;

        if (!stats) {
            throw new Error('Không tìm thấy dữ liệu thống kê.');
        }

        document.getElementById('totalUsers').textContent =
            stats.totalUsers ?? 0;

        document.getElementById('totalBooks').textContent =
            stats.totalBooks ?? 0;

        document.getElementById('totalCopies').textContent =
            stats.totalCopies ?? 0;

        document.getElementById('availableCopies').textContent =
            stats.availableCopies ?? 0;

        document.getElementById('activeBorrows').textContent =
            stats.activeBorrows ?? 0;

        document.getElementById('overdueBorrows').textContent =
            stats.overdueBorrows ?? 0;

        document.getElementById('pendingReservations').textContent =
            stats.pendingReservations ?? 0;

        document.getElementById('pendingRenewals').textContent =
            stats.pendingRenewals ?? 0;

        message.textContent = '';
    } catch (error) {
        message.textContent = error.message;

        if (
            error.message.toLowerCase().includes('token') ||
            error.message.toLowerCase().includes('unauthorized')
        ) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '../index.html';
        }
    }
}

document.getElementById('logoutButton').addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '../index.html';
});

if (token && currentUser) {
    loadDashboard();
}
