const renewalTableBody = document.getElementById('renewalTableBody');
const searchInput = document.getElementById('searchInput');
const statusFilter = document.getElementById('statusFilter');

let renewals = [];

function escapeRenewalHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    })[char]);
}

function renewalStatus(status) {
    const statuses = {
        pending: ['Chờ xử lý', 'pending'],
        processing: ['Đang xử lý', 'processing'],
        approved: ['Đã duyệt', 'approved'],
        rejected: ['Từ chối', 'rejected'],
        cancelled: ['Đã hủy', 'cancelled']
    };

    return statuses[status] || ['Không xác định', 'unknown'];
}

function renderRenewals(data) {
    if (!data.length) {
        renewalTableBody.innerHTML = `
            <tr><td colspan="9">Không tìm thấy yêu cầu gia hạn.</td></tr>
        `;
        return;
    }

    renewalTableBody.innerHTML = data.map((item, index) => {
        const user = item.userId || {};
        const record = item.borrowRecordId || {};
        const copy = record.bookCopyId || {};
        const book = copy.bookId || {};
        const status = renewalStatus(item.status);

        let actions = '<span>Không có thao tác</span>';

        if (item.status === 'pending') {
            actions = `
                <button class="action-button approve-button"
                    data-id="${escapeRenewalHTML(item._id)}">
                    Duyệt
                </button>
                <button class="action-button delete-button reject-button"
                    data-id="${escapeRenewalHTML(item._id)}">
                    Từ chối
                </button>
            `;
        }

        return `
            <tr>
                <td>${index + 1}</td>
                <td>${escapeRenewalHTML(user.name || '-')}</td>
                <td>${escapeRenewalHTML(user.email || '-')}</td>
                <td>${escapeRenewalHTML(book.title || 'Không xác định')}</td>
                <td>${formatDate(record.dueDate)}</td>
                <td>${formatDate(item.requestedDueDate)}</td>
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

function filterRenewals() {
    const keyword = searchInput.value.trim().toLowerCase();
    const selectedStatus = statusFilter.value;

    const filtered = renewals.filter(item => {
        const user = item.userId || {};
        const record = item.borrowRecordId || {};
        const copy = record.bookCopyId || {};
        const book = copy.bookId || {};

        const matchesKeyword =
            String(user.name || '').toLowerCase().includes(keyword) ||
            String(user.email || '').toLowerCase().includes(keyword) ||
            String(book.title || '').toLowerCase().includes(keyword);

        const matchesStatus =
            !selectedStatus || item.status === selectedStatus;

        return matchesKeyword && matchesStatus;
    });

    renderRenewals(filtered);
}

async function loadRenewals() {
    try {
        renewalTableBody.innerHTML = `
            <tr><td colspan="9">Đang tải dữ liệu...</td></tr>
        `;

        const result = await apiRequest('/renewals');

        renewals = Array.isArray(result) ? result : [];
        filterRenewals();
    } catch (error) {
        renewalTableBody.innerHTML = `
            <tr><td colspan="9">Không thể tải danh sách gia hạn.</td></tr>
        `;
        showMessage(error.message, 'error');
    }
}

async function updateRenewalStatus(id, status) {
    const message = status === 'approved'
        ? 'Bạn có chắc muốn duyệt yêu cầu gia hạn này?'
        : 'Bạn có chắc muốn từ chối yêu cầu gia hạn này?';

    if (!confirm(message)) {
        return;
    }

    try {
        const result = await apiRequest(`/renewals/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ status })
        });

        showMessage(result.message || 'Cập nhật thành công.', 'success');

        await loadRenewals();
    } catch (error) {
        showMessage(error.message, 'error');
    }
}

renewalTableBody.addEventListener('click', event => {
    const button = event.target.closest('button[data-id]');

    if (!button) return;

    const id = button.dataset.id;

    if (button.classList.contains('approve-button')) {
        updateRenewalStatus(id, 'approved');
    } else if (button.classList.contains('reject-button')) {
        updateRenewalStatus(id, 'rejected');
    }
});

searchInput.addEventListener('input', filterRenewals);
statusFilter.addEventListener('change', filterRenewals);

document.getElementById('refreshButton').addEventListener('click', loadRenewals);

loadRenewals();
