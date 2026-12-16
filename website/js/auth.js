const loginForm = document.getElementById('loginForm');
const errorMessage = document.getElementById('errorMessage');
const loginButton = document.getElementById('loginButton');

loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    errorMessage.textContent = '';
    loginButton.disabled = true;
    loginButton.textContent = 'ĐANG ĐĂNG NHẬP...';

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    try {
        const result = await apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });

        if (!result.token || !result.user) {
            throw new Error('Dữ liệu đăng nhập không hợp lệ.');
        }

        if (!['admin', 'librarian', 'reader'].includes(result.user.role)) {
            throw new Error('Vai trò tài khoản không hợp lệ.');
        }

        localStorage.setItem('token', result.token);
        localStorage.setItem('user', JSON.stringify(result.user));

        window.location.href = result.user.role === 'reader'
            ? 'reader/portal.html'
            : 'pages/dashboard.html';
    } catch (error) {
        errorMessage.textContent = error.message;
    } finally {
        loginButton.disabled = false;
        loginButton.textContent = 'ĐĂNG NHẬP';
    }
});
