const reservationTableBody = document.getElementById('reservationTableBody');
const searchInput = document.getElementById('searchInput');
const statusFilter = document.getElementById('statusFilter');

let reservations = [];

function escapeReservationHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    })[char]);
}

function reservationStatus(status) {
    const statuses = {
        pending: ['Chờ xử lý', 'pending'],
        approved: ['Đã duyệt', 'approved'],
        rejected: ['Từ chối', 'rejected'],
        cancelled: ['Đã hủy', 'cancelled'],
        fulfilled: ['Đã giao sách', 'fulfilled']
    };

    return statuses[status] || ['Không xác định', 'unknown'];
}

function renderReservations(data) {
    if (!data.length) {
        reservationTableBody.innerHTML = `
            <tr><td colspan="8">Không tìm thấy yêu cầu đặt trước.</td></tr>
        `;
        return;
    }

    reservationTableBody.innerHTML = data.map((item, index) => {
        const user = item.userId || {};
        const book = item.bookId || {};
        const copy = item.bookCopyId || {};
        const status = reservationStatus(item.status);

        let actions = '<span>Không có thao tác</span>';

        if (item.status === 'pending') {
            actions = `
                <button class="action-button approve-button"
                    data-id="${escapeReservationHTML(item._id)}">
                    Duyệt
                </button>
                <button class="action-button delete-button reject-button"
                    data-id="${escapeReservationHTML(item._id)}">
                    Từ chối
                </button>
            `;
        } else if (item.status === 'approved') {
            actions = `
                <button class="action-button return-button fulfill-button"
                    data-id="${escapeReservationHTML(item._id)}">
                    Xác nhận giao sách
                </button>
            `;
        }

        return `
            <tr>
                <td>${index + 1}</td>
                <td>${escapeReservationHTML(user.name || '-')}</td>
                <td>${escapeReservationHTML(user.email || '-')}</td>
                <td>${escapeReservationHTML(book.title || '-')}</td>
                <td>${escapeReservationHTML(copy.copyCode || 'Chưa phân bổ')}</td>
                <td>${formatDate(item.createdAt)}</td>
                <td>
                    <span class="status-badge status-${status[1]}">
                        ${status[0]}
                    </span>
                </td>
                <td>${actions}</td>
            </tr>
        `;
    }).join('');
}

function filterReservations() {
    const keyword = searchInput.value.trim().toLowerCase();
    const selectedStatus = statusFilter.value;

    const filtered = reservations.filter(item => {
        const user = item.userId || {};
        const book = item.bookId || {};

        const matchesKeyword =
            String(user.name || '').toLowerCase().includes(keyword) ||
            String(user.email || '').toLowerCase().includes(keyword) ||
            String(book.title || '').toLowerCase().includes(keyword);

        const matchesStatus =
            !selectedStatus || item.status === selectedStatus;

        return matchesKeyword && matchesStatus;
    });

    renderReservations(filtered);
}

async function loadReservations() {
    try {
        reservationTableBody.innerHTML = `
            <tr><td colspan="8">Đang tải dữ liệu...</td></tr>
        `;

        const result = await apiRequest('/reservations');

        reservations = Array.isArray(result) ? result : [];
        filterReservations();
    } catch (error) {
        reservationTableBody.innerHTML = `
            <tr><td colspan="8">Không thể tải danh sách đặt trước.</td></tr>
        `;
        showMessage(error.message, 'error');
    }
}

async function updateReservationStatus(id, status, dueDate) {
    const messages = {
        approved: 'Bạn có chắc muốn duyệt yêu cầu này và giữ một bản sao sách?',
        rejected: 'Bạn có chắc muốn từ chối yêu cầu này?',
        fulfilled: 'Xác nhận đã giao sách cho độc giả và tạo phiếu mượn?'
    };

    if (!confirm(messages[status])) {
        return;
    }

    try {
        const body = { status };

        if (status === 'fulfilled') {
            const defaultDueDate = new Date();
            defaultDueDate.setDate(defaultDueDate.getDate() + 14);
            defaultDueDate.setHours(23, 59, 59, 999);

            body.dueDate = defaultDueDate.toISOString();
        }

        const result = await apiRequest(`/reservations/${id}`, {
            method: 'PUT',
            body: JSON.stringify(body)
        });

        showMessage(result.message || 'Cập nhật thành công.', 'success');

        await loadReservations();
    } catch (error) {
        showMessage(error.message, 'error');
    }
}

reservationTableBody.addEventListener('click', event => {
    const button = event.target.closest('button[data-id]');

    if (!button) return;

    const id = button.dataset.id;

    if (button.classList.contains('approve-button')) {
        updateReservationStatus(id, 'approved');
    } else if (button.classList.contains('reject-button')) {
        updateReservationStatus(id, 'rejected');
    } else if (button.classList.contains('fulfill-button')) {
        updateReservationStatus(id, 'fulfilled');
    }
});

searchInput.addEventListener('input', filterReservations);
statusFilter.addEventListener('change', filterReservations);

document.getElementById('refreshButton').addEventListener('click', loadReservations);

loadReservations();
