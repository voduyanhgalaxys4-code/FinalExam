const borrowTableBody = document.getElementById('borrowTableBody');
const searchInput = document.getElementById('searchInput');
const statusFilter = document.getElementById('statusFilter');

const borrowForm = document.getElementById('borrowForm');
const borrowRecordForm = document.getElementById('borrowRecordForm');

const addBorrowButton = document.getElementById('addBorrowButton');
const cancelBorrowButton = document.getElementById('cancelBorrowButton');
const saveBorrowButton = document.getElementById('saveBorrowButton');

const readerIdInput = document.getElementById('readerId');
const bookCopyIdInput = document.getElementById('bookCopyId');
const dueDateInput = document.getElementById('dueDate');

let borrowRecords = [];
let readers = [];
let availableCopies = [];

function escapeBorrowHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    })[char]);
}

function formatBorrowDate(value) {
    if (!value) return '-';

    return new Date(value).toLocaleDateString('vi-VN');
}

function getBorrowStatus(record) {
    if (record.status === 'returned') {
        return {
            label: 'Đã trả',
            className: 'returned'
        };
    }

    if (record.isOverdue) {
        return {
            label: 'Quá hạn',
            className: 'overdue'
        };
    }

    return {
        label: 'Đang mượn',
        className: 'active'
    };
}

function renderBorrowRecords(data) {
    if (!data.length) {
        borrowTableBody.innerHTML = `
            <tr><td colspan="9">Không tìm thấy phiếu mượn.</td></tr>
        `;
        return;
    }

    borrowTableBody.innerHTML = data.map((record, index) => {
        const user = record.userId || {};
        const copy = record.bookCopyId || {};
        const book = copy.bookId || {};
        const status = getBorrowStatus(record);

        return `
            <tr>
                <td>${index + 1}</td>
                <td>${escapeBorrowHTML(user.name || 'Không xác định')}</td>
                <td>${escapeBorrowHTML(book.title || 'Không xác định')}</td>
                <td>${escapeBorrowHTML(copy.copyCode || '-')}</td>
                <td>${formatBorrowDate(record.borrowDate)}</td>
                <td>${formatBorrowDate(record.dueDate)}</td>
                <td>${formatBorrowDate(record.returnDate)}</td>
                <td>
                    <span class="status-badge status-${status.className}">
                        ${status.label}
                    </span>
                </td>
                <td>
                    ${
                        record.status === 'active'
                            ? `<button class="action-button return-button"
                                data-id="${escapeBorrowHTML(record._id)}">
                                Xác nhận trả
                               </button>`
                            : '<span>Hoàn tất</span>'
                    }
                </td>
            </tr>
        `;
    }).join('');
}

function filterBorrowRecords() {
    const keyword = searchInput.value.trim().toLowerCase();
    const selectedStatus = statusFilter.value;

    const filtered = borrowRecords.filter(record => {
        const user = record.userId || {};
        const copy = record.bookCopyId || {};
        const book = copy.bookId || {};

        const matchesKeyword =
            String(user.name || '').toLowerCase().includes(keyword) ||
            String(user.email || '').toLowerCase().includes(keyword) ||
            String(book.title || '').toLowerCase().includes(keyword) ||
            String(copy.copyCode || '').toLowerCase().includes(keyword);

        let matchesStatus = true;

        if (selectedStatus === 'overdue') {
            matchesStatus = record.status === 'active' && record.isOverdue;
        } else if (selectedStatus) {
            matchesStatus = record.status === selectedStatus;
        }

        return matchesKeyword && matchesStatus;
    });

    renderBorrowRecords(filtered);
}

async function loadBorrowRecords() {
    try {
        borrowTableBody.innerHTML = `
            <tr><td colspan="9">Đang tải dữ liệu...</td></tr>
        `;

        const result = await apiRequest('/borrow-records');

        borrowRecords = Array.isArray(result) ? result : [];
        filterBorrowRecords();
    } catch (error) {
        borrowTableBody.innerHTML = `
            <tr><td colspan="9">Không thể tải danh sách phiếu mượn.</td></tr>
        `;
        showMessage(error.message, 'error');
    }
}

async function loadReaders() {
    const result = await apiRequest('/users');

    readers = Array.isArray(result)
        ? result.filter(user => user.role === 'reader')
        : [];

    readerIdInput.innerHTML = `
        <option value="">-- Chọn độc giả --</option>
        ${readers.map(user => `
            <option value="${escapeBorrowHTML(user._id)}">
                ${escapeBorrowHTML(user.name)} - ${escapeBorrowHTML(user.email)}
            </option>
        `).join('')}
    `;
}

async function loadAvailableCopies() {
    const result = await apiRequest('/book-copies?status=available');

    availableCopies = Array.isArray(result) ? result : [];

    bookCopyIdInput.innerHTML = `
        <option value="">-- Chọn bản sao có sẵn --</option>
        ${availableCopies.map(copy => {
            const book = copy.bookId || {};

            return `
                <option value="${escapeBorrowHTML(copy._id)}">
                    ${escapeBorrowHTML(book.title || 'Không xác định')}
                    - ${escapeBorrowHTML(copy.copyCode)}
                </option>
            `;
        }).join('')}
    `;
}

function getLocalDateString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

async function openBorrowForm() {
    try {
        borrowRecordForm.reset();

        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        dueDateInput.min = getLocalDateString(tomorrow);
        dueDateInput.value = dueDateInput.min;

        addBorrowButton.disabled = true;

        await Promise.all([
            loadReaders(),
            loadAvailableCopies()
        ]);

        if (!readers.length) {
            showMessage('Chưa có tài khoản độc giả.', 'error');
            return;
        }

        if (!availableCopies.length) {
            showMessage('Hiện không có bản sao sách nào sẵn sàng.', 'error');
            return;
        }

        borrowForm.hidden = false;
        borrowForm.scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        showMessage(error.message, 'error');
    } finally {
        addBorrowButton.disabled = false;
    }
}

function closeBorrowForm() {
    borrowForm.hidden = true;
    borrowRecordForm.reset();
}

async function handleCreateBorrow(event) {
    event.preventDefault();

    const userId = readerIdInput.value;
    const bookCopyId = bookCopyIdInput.value;
    const dueDate = dueDateInput.value;

    if (!userId || !bookCopyId || !dueDate) {
        showMessage('Vui lòng điền đầy đủ thông tin.', 'error');
        return;
    }

    const parsedDueDate = new Date(`${dueDate}T23:59:59`);

    if (Number.isNaN(parsedDueDate.getTime()) || parsedDueDate <= new Date()) {
        showMessage('Hạn trả phải là một ngày trong tương lai.', 'error');
        return;
    }

    try {
        saveBorrowButton.disabled = true;

        await apiRequest('/borrow-records', {
            method: 'POST',
            body: JSON.stringify({
                userId,
                bookCopyId,
                dueDate: parsedDueDate.toISOString()
            })
        });

        closeBorrowForm();

        showMessage('Tạo phiếu mượn thành công.', 'success');

        await Promise.all([
            loadBorrowRecords(),
            loadAvailableCopies()
        ]);
    } catch (error) {
        showMessage(error.message, 'error');
    } finally {
        saveBorrowButton.disabled = false;
    }
}

async function returnBorrowedBook(id) {
    const record = borrowRecords.find(item => item._id === id);

    if (!record) return;

    if (!confirm('Xác nhận độc giả đã trả cuốn sách này?')) {
        return;
    }

    try {
        await apiRequest(`/borrow-records/${id}/return`, {
            method: 'PUT'
        });

        showMessage('Xác nhận trả sách thành công.', 'success');

        await Promise.all([
            loadBorrowRecords(),
            loadAvailableCopies()
        ]);
    } catch (error) {
        showMessage(error.message, 'error');
    }
}

borrowTableBody.addEventListener('click', event => {
    const button = event.target.closest('.return-button');

    if (button) {
        returnBorrowedBook(button.dataset.id);
    }
});

addBorrowButton.addEventListener('click', openBorrowForm);
cancelBorrowButton.addEventListener('click', closeBorrowForm);
borrowRecordForm.addEventListener('submit', handleCreateBorrow);

searchInput.addEventListener('input', filterBorrowRecords);
statusFilter.addEventListener('change', filterBorrowRecords);

document.getElementById('refreshButton').addEventListener('click', async () => {
    await loadBorrowRecords();
});

loadBorrowRecords();
