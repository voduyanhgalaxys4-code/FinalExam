const currentToken = localStorage.getItem('token');
let currentUser = null;

try {
    currentUser = JSON.parse(localStorage.getItem('user'));
} catch {
    currentUser = null;
}

if (
    !currentToken ||
    !currentUser ||
    !['admin', 'librarian'].includes(currentUser.role)
) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '../index.html';
}

if (currentUser) {
    const nameElement = document.getElementById('userName');
    const roleElement = document.getElementById('userRole');

    if (nameElement) {
        nameElement.textContent = currentUser.name || currentUser.email;
    }

    if (roleElement) {
        roleElement.textContent =
            currentUser.role === 'admin'
                ? 'Quản trị viên'
                : 'Thủ thư';
    }
}

const logoutButton = document.getElementById('logoutButton');

if (logoutButton) {
    logoutButton.addEventListener('click', () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '../index.html';
    });
}

function showMessage(message, type = '') {
    const element = document.getElementById('message');

    if (!element) return;

    element.textContent = message;
    element.className = `status-message ${type}`;
}

function formatDate(date) {
    if (!date) return '--';

    return new Date(date).toLocaleDateString('vi-VN');
}
