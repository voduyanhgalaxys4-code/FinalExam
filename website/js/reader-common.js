let readerCurrentUser = null;

function clearReaderSession() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
}

function readerLogout(redirect = true) {
    clearReaderSession();
    if (redirect) window.location.href = '../index.html';
}

async function initializeReaderSession() {
    const token = localStorage.getItem('token');
    if (!token) {
        readerLogout();
        return null;
    }

    try {
        const user = await apiRequest('/auth/me');
        if (!user || user.role !== 'reader') {
            if (user && ['admin', 'librarian'].includes(user.role)) {
                window.location.href = '../pages/dashboard.html';
                return null;
            }
            readerLogout();
            return null;
        }

        readerCurrentUser = user;
        localStorage.setItem('user', JSON.stringify({
            id: user._id || user.id,
            name: user.name,
            email: user.email,
            role: user.role
        }));
        const name = document.getElementById('readerName');
        if (name) name.textContent = user.name || user.email || 'Độc giả';
        return user;
    } catch (error) {
        if (localStorage.getItem('token')) {
            const message = document.getElementById('profileMessage');
            if (message) {
                message.textContent = error.message;
                message.className = 'reader-message error';
            }
        }
        return null;
    }
}

document.getElementById('logoutButton')?.addEventListener('click', () => readerLogout());
