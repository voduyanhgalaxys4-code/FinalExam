const readerStatusLabels = {
    pending: 'Đang chờ xử lý', approved: 'Đã duyệt', rejected: 'Đã từ chối',
    cancelled: 'Đã hủy', fulfilled: 'Đã hoàn tất', active: 'Đang mượn',
    returned: 'Đã trả', processing: 'Đang xử lý'
};

let readerBooks = [];
let readerBorrows = [];
let readerReservations = [];
let readerRenewals = [];

function readerEscape(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
    })[char]);
}

function readerDate(value) {
    if (!value) return '--';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '--' : date.toLocaleDateString('vi-VN');
}

function readerStatus(status, overdue = false) {
    const label = overdue ? 'Quá hạn' : (readerStatusLabels[status] || status || 'Không rõ');
    const css = overdue ? 'overdue' : (status || '');
    return `<span class="reader-status ${readerEscape(css)}">${readerEscape(label)}</span>`;
}

function readerMessage(id, message, type = '') {
    const element = document.getElementById(id);
    if (!element) return;
    element.textContent = message || '';
    element.className = `reader-message ${type}`;
}

function readerShowError(containerId, message) {
    const element = document.getElementById(containerId);
    if (element) element.innerHTML = `<div class="reader-error">${readerEscape(message)}</div>`;
}

function activateReaderTab(tab) {
    document.querySelectorAll('.reader-tab').forEach(button => {
        button.classList.toggle('active', button.dataset.tab === tab);
    });
    document.querySelectorAll('.reader-panel').forEach(panel => {
        panel.classList.toggle('active', panel.id === `panel-${tab}`);
    });
}

document.querySelectorAll('.reader-tab').forEach(button => {
    button.addEventListener('click', () => activateReaderTab(button.dataset.tab));
});

async function loadReaderBooks(search = '') {
    const container = document.getElementById('booksList');
    container.innerHTML = '<div class="reader-loading">Đang tải danh sách sách...</div>';
    try {
        const query = search ? `?search=${encodeURIComponent(search)}` : '';
        const data = await apiRequest(`/books${query}`);
        readerBooks = Array.isArray(data) ? data : [];
        if (!readerBooks.length) {
            container.innerHTML = '<div class="reader-empty">Không tìm thấy sách phù hợp.</div>';
            return;
        }
        container.innerHTML = readerBooks.map(book => `
            <article class="reader-card">
                <h3>${readerEscape(book.title)}</h3>
                <p><strong>Tác giả:</strong> ${readerEscape(book.author)}</p>
                <p><strong>Thể loại:</strong> ${readerEscape(book.category)}</p>
                <p><strong>Nhà xuất bản:</strong> ${readerEscape(book.publisher || 'Chưa cập nhật')}</p>
                <p><strong>Năm xuất bản:</strong> ${readerEscape(book.publishYear || '--')}</p>
                ${book.description ? `<p>${readerEscape(book.description)}</p>` : ''}
                <div class="reader-card-actions"><button class="reader-button primary" data-action="reserve" data-id="${readerEscape(book._id)}">ĐẶT TRƯỚC</button></div>
            </article>
        `).join('');
    } catch (error) {
        readerShowError('booksList', error.message);
    }
}

async function loadReaderBorrows() {
    const container = document.getElementById('borrowsList');
    container.innerHTML = '<div class="reader-loading">Đang tải phiếu mượn...</div>';
    try {
        const data = await apiRequest('/borrow-records');
        readerBorrows = Array.isArray(data) ? data : [];
        if (!readerBorrows.length) {
            container.innerHTML = '<div class="reader-empty">Bạn chưa có phiếu mượn nào.</div>';
            return;
        }
        container.innerHTML = readerBorrows.map(record => {
            const copy = record.bookCopyId || {};
            const book = copy.bookId || {};
            const active = record.status === 'active';
            const overdue = Boolean(record.isOverdue);
            const requested = readerRenewals.some(item => String(item.borrowRecordId?._id || item.borrowRecordId) === String(record._id) && ['pending','processing'].includes(item.status));
            const dueMin = record.dueDate ? new Date(new Date(record.dueDate).getTime() + 86400000).toISOString().slice(0,10) : '';
            return `
                <article class="reader-card">
                    <h3>${readerEscape(book.title || 'Sách không xác định')}</h3>
                    <p><strong>Tác giả:</strong> ${readerEscape(book.author || '--')}</p>
                    <p><strong>Mã bản sao:</strong> ${readerEscape(copy.copyCode || '--')}</p>
                    <p><strong>Ngày mượn:</strong> ${readerDate(record.createdAt)}</p>
                    <p><strong>Hạn trả:</strong> ${readerDate(record.dueDate)}</p>
                    ${readerStatus(record.status, overdue)}
                    ${active ? (requested ? '<p>Đã có yêu cầu gia hạn đang chờ xử lý.</p>' : `
                        <form class="reader-inline-form renewal-form" data-id="${readerEscape(record._id)}">
                            <label>Ngày trả mới<input class="reader-input" type="date" name="requestedDueDate" min="${readerEscape(dueMin)}" required></label>
                            <button class="reader-button primary" type="submit">GỬI GIA HẠN</button>
                        </form>` ) : ''}
                </article>`;
        }).join('');
    } catch (error) {
        readerShowError('borrowsList', error.message);
    }
}

async function loadReaderReservations() {
    const container = document.getElementById('reservationsList');
    container.innerHTML = '<div class="reader-loading">Đang tải yêu cầu đặt trước...</div>';
    try {
        const data = await apiRequest('/reservations');
        readerReservations = Array.isArray(data) ? data : [];
        if (!readerReservations.length) {
            container.innerHTML = '<div class="reader-empty">Bạn chưa có yêu cầu đặt trước nào.</div>';
            return;
        }
        container.innerHTML = readerReservations.map(item => {
            const book = item.bookId || {};
            const canCancel = ['pending','approved'].includes(item.status);
            return `<article class="reader-card">
                <h3>${readerEscape(book.title || 'Sách không xác định')}</h3>
                <p><strong>Tác giả:</strong> ${readerEscape(book.author || '--')}</p>
                <p><strong>Ngày yêu cầu:</strong> ${readerDate(item.createdAt)}</p>
                ${readerStatus(item.status)}
                ${canCancel ? `<div class="reader-card-actions"><button class="reader-button danger" data-action="cancel-reservation" data-id="${readerEscape(item._id)}">HỦY YÊU CẦU</button></div>` : ''}
            </article>`;
        }).join('');
    } catch (error) {
        readerShowError('reservationsList', error.message);
    }
}

async function loadReaderRenewals() {
    const container = document.getElementById('renewalsList');
    container.innerHTML = '<div class="reader-loading">Đang tải yêu cầu gia hạn...</div>';
    try {
        const data = await apiRequest('/renewals');
        readerRenewals = Array.isArray(data) ? data : [];
        if (!readerRenewals.length) {
            container.innerHTML = '<div class="reader-empty">Bạn chưa có yêu cầu gia hạn nào.</div>';
            return;
        }
        container.innerHTML = readerRenewals.map(item => {
            const record = item.borrowRecordId || {};
            const copy = record.bookCopyId || {};
            const book = copy.bookId || {};
            return `<article class="reader-card">
                <h3>${readerEscape(book.title || 'Sách không xác định')}</h3>
                <p><strong>Hạn trả hiện tại:</strong> ${readerDate(record.dueDate)}</p>
                <p><strong>Ngày trả đề nghị:</strong> ${readerDate(item.requestedDueDate)}</p>
                <p><strong>Ngày gửi:</strong> ${readerDate(item.createdAt)}</p>
                ${readerStatus(item.status)}
            </article>`;
        }).join('');
    } catch (error) {
        readerShowError('renewalsList', error.message);
    }
}

function renderReaderProfile(user) {
    const fields = [
        ['Họ và tên', user.name], ['Email', user.email],
        ['Số điện thoại', user.phone], ['Địa chỉ', user.address],
        ['Vai trò', 'Độc giả']
    ];
    document.getElementById('profileDetails').innerHTML = fields.map(([label, value]) => `
        <div class="reader-profile-item"><span>${readerEscape(label)}</span><strong>${readerEscape(value || 'Chưa cập nhật')}</strong></div>
    `).join('');
}

async function refreshReaderData() {
    await loadReaderRenewals();
    await Promise.all([loadReaderBooks(), loadReaderBorrows(), loadReaderReservations()]);
    if (readerCurrentUser) renderReaderProfile(readerCurrentUser);
}

document.getElementById('bookSearchButton').addEventListener('click', () => loadReaderBooks(document.getElementById('bookSearch').value.trim()));
document.getElementById('bookSearch').addEventListener('keydown', event => {
    if (event.key === 'Enter') loadReaderBooks(event.currentTarget.value.trim());
});
document.getElementById('bookRefreshButton').addEventListener('click', () => loadReaderBooks());

document.getElementById('booksList').addEventListener('click', async event => {
    const button = event.target.closest('[data-action="reserve"]');
    if (!button) return;
    button.disabled = true;
    try {
        await apiRequest('/reservations', { method: 'POST', body: JSON.stringify({ bookId: button.dataset.id }) });
        readerMessage('booksMessage', 'Đã gửi yêu cầu đặt trước.', 'success');
        await loadReaderReservations();
        activateReaderTab('reservations');
    } catch (error) {
        readerMessage('booksMessage', error.message, 'error');
    } finally { button.disabled = false; }
});

document.getElementById('reservationsList').addEventListener('click', async event => {
    const button = event.target.closest('[data-action="cancel-reservation"]');
    if (!button) return;
    if (!window.confirm('Bạn có chắc muốn hủy yêu cầu đặt trước này?')) return;
    button.disabled = true;
    try {
        await apiRequest(`/reservations/${button.dataset.id}`, { method: 'PUT', body: JSON.stringify({ status: 'cancelled' }) });
        readerMessage('reservationsMessage', 'Đã hủy yêu cầu đặt trước.', 'success');
        await loadReaderReservations();
    } catch (error) {
        readerMessage('reservationsMessage', error.message, 'error');
        button.disabled = false;
    }
});

document.getElementById('borrowsList').addEventListener('submit', async event => {
    const form = event.target.closest('.renewal-form');
    if (!form) return;
    event.preventDefault();
    const button = form.querySelector('button[type="submit"]');
    const requestedDueDate = form.elements.requestedDueDate.value;
    button.disabled = true;
    try {
        await apiRequest('/renewals', { method: 'POST', body: JSON.stringify({ borrowRecordId: form.dataset.id, requestedDueDate }) });
        readerMessage('borrowsMessage', 'Đã gửi yêu cầu gia hạn.', 'success');
        await loadReaderRenewals();
        await loadReaderBorrows();
        activateReaderTab('renewals');
    } catch (error) {
        readerMessage('borrowsMessage', error.message, 'error');
        button.disabled = false;
    }
});

(async function startReaderPortal() {
    const user = await initializeReaderSession();
    if (!user) return;
    renderReaderProfile(user);
    await refreshReaderData();
})();
