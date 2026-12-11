const readerTableBody = document.getElementById('readerTableBody');
const searchInput = document.getElementById('searchInput');
const readerForm = document.getElementById('readerForm');
const accountForm = document.getElementById('accountForm');

const addReaderButton = document.getElementById('addReaderButton');
const cancelReaderButton = document.getElementById('cancelReaderButton');
const saveReaderButton = document.getElementById('saveReaderButton');

const isAdmin = currentUser.role === 'admin';

let readers = [];
let editingReaderId = null;

const roleLabels = {
    admin: 'Quản trị viên',
    librarian: 'Thủ thư',
    reader: 'Độc giả'
};

function escapeReaderHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    })[char]);
}

function renderReaders(data) {
    if (!data.length) {
        readerTableBody.innerHTML = `
            <tr><td colspan="8">Không tìm thấy tài khoản.</td></tr>
        `;
        return;
    }

    readerTableBody.innerHTML = data.map((user, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${escapeReaderHTML(user.name)}</td>
            <td>${escapeReaderHTML(user.email)}</td>
            <td>${escapeReaderHTML(user.phone || '-')}</td>
            <td>${escapeReaderHTML(user.address || '-')}</td>
            <td>${roleLabels[user.role] || escapeReaderHTML(user.role)}</td>
            <td>${formatDate(user.createdAt)}</td>
            <td>
                ${
                    isAdmin
                        ? `<button class="action-button edit-button"
                            data-id="${escapeReaderHTML(user._id)}">
                            Sửa
                           </button>
                           <button class="action-button delete-button"
                            data-id="${escapeReaderHTML(user._id)}">
                            Xóa
                           </button>`
                        : `<button class="action-button detail-button"
                            data-id="${escapeReaderHTML(user._id)}">
                            Chi tiết
                           </button>`
                }
            </td>
        </tr>
    `).join('');
}

async function loadReaders() {
    try {
        readerTableBody.innerHTML = `
            <tr><td colspan="8">Đang tải dữ liệu...</td></tr>
        `;

        const result = await apiRequest('/users');

        readers = Array.isArray(result) ? result : [];
        filterReaders();
    } catch (error) {
        readerTableBody.innerHTML = `
            <tr><td colspan="8">Không thể tải danh sách tài khoản.</td></tr>
        `;
        showMessage(error.message, 'error');
    }
}

function filterReaders() {
    const keyword = searchInput.value.trim().toLowerCase();

    const filtered = readers.filter(user =>
        String(user.name || '').toLowerCase().includes(keyword) ||
        String(user.email || '').toLowerCase().includes(keyword) ||
        String(user.phone || '').toLowerCase().includes(keyword)
    );

    renderReaders(filtered);
}

function openCreateForm() {
    editingReaderId = null;
    accountForm.reset();

    document.getElementById('readerFormTitle').textContent =
        'Thêm tài khoản mới';

    document.getElementById('passwordGroup').hidden = false;

    document.getElementById('password').required = true;
    document.getElementById('email').disabled = false;

    document.getElementById('role').disabled = false;

    saveReaderButton.textContent = 'Thêm tài khoản';
    readerForm.hidden = false;
    readerForm.scrollIntoView({ behavior: 'smooth' });
}

function openEditForm(user) {
    editingReaderId = user._id;
    accountForm.reset();

    document.getElementById('readerFormTitle').textContent =
        'Cập nhật tài khoản';

    document.getElementById('name').value = user.name || '';
    document.getElementById('email').value = user.email || '';
    document.getElementById('phone').value = user.phone || '';
    document.getElementById('address').value = user.address || '';
    document.getElementById('role').value = user.role || 'reader';

    document.getElementById('passwordGroup').hidden = true;
    document.getElementById('password').required = false;

    document.getElementById('email').disabled = false;
    document.getElementById('role').disabled = false;

    saveReaderButton.textContent = 'Lưu thay đổi';
    readerForm.hidden = false;
    readerForm.scrollIntoView({ behavior: 'smooth' });
}

function closeReaderForm() {
    readerForm.hidden = true;
    accountForm.reset();
    editingReaderId = null;

    document.getElementById('passwordGroup').hidden = false;
    document.getElementById('password').required = true;
    document.getElementById('email').disabled = false;
    document.getElementById('role').disabled = false;
}

async function handleAccountSubmit(event) {
    event.preventDefault();

    if (!isAdmin) return;

    const data = {
        name: document.getElementById('name').value.trim(),
        email: document.getElementById('email').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        address: document.getElementById('address').value.trim(),
        role: document.getElementById('role').value
    };

    if (!data.name || !data.email) {
        showMessage('Vui lòng nhập họ tên và email.', 'error');
        return;
    }

    try {
        saveReaderButton.disabled = true;

        if (editingReaderId) {
            await apiRequest(`/users/${editingReaderId}`, {
                method: 'PUT',
                body: JSON.stringify(data)
            });

            showMessage('Cập nhật tài khoản thành công.', 'success');
        } else {
            data.password = document.getElementById('password').value;

            if (data.password.length < 6) {
                showMessage('Mật khẩu phải có ít nhất 6 ký tự.', 'error');
                return;
            }

            await apiRequest('/users', {
                method: 'POST',
                body: JSON.stringify(data)
            });

            showMessage('Tạo tài khoản thành công.', 'success');
        }

        closeReaderForm();
        await loadReaders();
    } catch (error) {
        showMessage(error.message, 'error');
    } finally {
        saveReaderButton.disabled = false;
    }
}

async function deleteReader(id) {
    const user = readers.find(item => item._id === id);

    if (!user) return;

    if (id === currentUser.id || id === currentUser._id) {
        showMessage('Bạn không thể xóa tài khoản đang đăng nhập.', 'error');
        return;
    }

    if (!confirm(`Bạn có chắc muốn xóa tài khoản "${user.name}"?`)) {
        return;
    }

    try {
        await apiRequest(`/users/${id}`, {
            method: 'DELETE'
        });

        showMessage('Xóa tài khoản thành công.', 'success');
        await loadReaders();
    } catch (error) {
        showMessage(error.message, 'error');
    }
}

async function showReaderDetail(id) {
    try {
        const user = await apiRequest(`/users/${id}`);

        alert(
            `THÔNG TIN TÀI KHOẢN\n\n` +
            `Họ tên: ${user.name}\n` +
            `Email: ${user.email}\n` +
            `Điện thoại: ${user.phone || '-'}\n` +
            `Địa chỉ: ${user.address || '-'}\n` +
            `Vai trò: ${roleLabels[user.role] || user.role}`
        );
    } catch (error) {
        showMessage(error.message, 'error');
    }
}

readerTableBody.addEventListener('click', event => {
    const editButton = event.target.closest('.edit-button');
    const deleteButton = event.target.closest('.delete-button');
    const detailButton = event.target.closest('.detail-button');

    if (editButton && isAdmin) {
        const user = readers.find(item => item._id === editButton.dataset.id);
        if (user) openEditForm(user);
    }

    if (deleteButton && isAdmin) {
        deleteReader(deleteButton.dataset.id);
    }

    if (detailButton) {
        showReaderDetail(detailButton.dataset.id);
    }
});

if (isAdmin) {
    addReaderButton.addEventListener('click', openCreateForm);
} else {
    addReaderButton.hidden = true;
    readerForm.hidden = true;
}

cancelReaderButton.addEventListener('click', closeReaderForm);
accountForm.addEventListener('submit', handleAccountSubmit);

document.getElementById('searchButton').addEventListener('click', filterReaders);
searchInput.addEventListener('input', filterReaders);

document.getElementById('refreshButton').addEventListener('click', loadReaders);

loadReaders();
