const copyTableBody = document.getElementById('copyTableBody');
const searchInput = document.getElementById('searchInput');
const searchButton = document.getElementById('searchButton');
const refreshButton = document.getElementById('refreshButton');

const copyForm = document.getElementById('copyForm');
const copyFormPanel = document.getElementById('copyFormPanel');
const addCopyButton = document.getElementById('addCopyButton');
const cancelCopyButton = document.getElementById('cancelFormButton');
const saveCopyButton = document.getElementById('saveCopyButton');

const bookIdInput = document.getElementById('bookId');
const copyCodeInput = document.getElementById('copyCode');
const statusInput = document.getElementById('status');

let allCopies = [];
let allBooks = [];
let editingCopyId = null;

const statusLabels = {
    available: 'Có sẵn',
    reserved: 'Đã đặt trước',
    borrowed: 'Đang được mượn',
    maintenance: 'Đang bảo trì',
    lost: 'Đã mất'
};

function escapeCopyHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    })[char]);
}

function renderCopies(copies) {
    if (!copies.length) {
        copyTableBody.innerHTML = `
            <tr>
                <td colspan="5">Không tìm thấy bản sao sách.</td>
            </tr>
        `;
        return;
    }

    copyTableBody.innerHTML = copies.map((copy, index) => {
        const book = copy.bookId || {};
        const canEdit = !['borrowed', 'reserved'].includes(copy.status);

        return `
            <tr>
                <td>${index + 1}</td>
                <td>${escapeCopyHTML(copy.copyCode)}</td>
                <td>${escapeCopyHTML(book.title || 'Không xác định')}</td>
                <td>
                    <span class="status-badge status-${escapeCopyHTML(copy.status)}">
                        ${statusLabels[copy.status] || escapeCopyHTML(copy.status)}
                    </span>
                </td>
                <td>
                    ${
                        canEdit
                            ? `<button class="action-button edit-button"
                                data-id="${escapeCopyHTML(copy._id)}">
                                Cập nhật trạng thái
                               </button>`
                            : '<span>Đang trong quy trình mượn/đặt</span>'
                    }
                </td>
            </tr>
        `;
    }).join('');
}

async function loadBooks() {
    const books = await apiRequest('/books');

    allBooks = Array.isArray(books) ? books : [];

    bookIdInput.innerHTML = `
        <option value="">-- Chọn sách --</option>
        ${allBooks.map(book => `
            <option value="${escapeCopyHTML(book._id)}">
                ${escapeCopyHTML(book.title)}
            </option>
        `).join('')}
    `;
}

async function loadCopies() {
    try {
        copyTableBody.innerHTML = `
            <tr><td colspan="5">Đang tải dữ liệu...</td></tr>
        `;

        const copies = await apiRequest('/book-copies');

        allCopies = Array.isArray(copies) ? copies : [];
        filterCopies();
    } catch (error) {
        copyTableBody.innerHTML = `
            <tr><td colspan="5">Không thể tải danh sách bản sao.</td></tr>
        `;
        showMessage(error.message, 'error');
    }
}

function filterCopies() {
    const keyword = searchInput.value.trim().toLowerCase();

    const filtered = allCopies.filter(copy => {
        const book = copy.bookId || {};

        return (
            String(copy.copyCode || '').toLowerCase().includes(keyword) ||
            String(book.title || '').toLowerCase().includes(keyword) ||
            String(book.author || '').toLowerCase().includes(keyword)
        );
    });

    renderCopies(filtered);
}

function openAddForm() {
    editingCopyId = null;
    copyForm.reset();

    bookIdInput.disabled = false;
    copyCodeInput.disabled = false;
    bookIdInput.required = true;
    copyCodeInput.required = true;

    bookIdInput.parentElement.hidden = false;
    copyCodeInput.parentElement.hidden = false;

    statusInput.innerHTML = `
        <option value="available">Có sẵn</option>
        <option value="maintenance">Đang bảo trì</option>
        <option value="lost">Đã mất</option>
    `;

    document.getElementById('copyFormTitle').textContent = 'Thêm bản sao sách';
    saveCopyButton.textContent = 'Thêm bản sao';
    copyFormPanel.hidden = false;
}

function openEditForm(copy) {
    editingCopyId = copy._id;

    copyForm.reset();

    bookIdInput.required = false;
    copyCodeInput.required = false;
    bookIdInput.parentElement.hidden = true;
    copyCodeInput.parentElement.hidden = true;

    statusInput.innerHTML = `
        <option value="available">Có sẵn</option>
        <option value="maintenance">Đang bảo trì</option>
        <option value="lost">Đã mất</option>
    `;

    statusInput.value = copy.status;

    document.getElementById('copyFormTitle').textContent =
        `Cập nhật bản sao ${copy.copyCode}`;

    saveCopyButton.textContent = 'Lưu thay đổi';
    copyFormPanel.hidden = false;
}

function closeCopyForm() {
    copyFormPanel.hidden = true;
    copyForm.reset();
    editingCopyId = null;

    bookIdInput.disabled = false;
    copyCodeInput.disabled = false;
}

async function handleCopySubmit(event) {
    event.preventDefault();

    try {
        saveCopyButton.disabled = true;

        if (editingCopyId) {
            await apiRequest(`/book-copies/${editingCopyId}`, {
                method: 'PUT',
                body: JSON.stringify({
                    status: statusInput.value
                })
            });

            showMessage('Cập nhật trạng thái bản sao thành công.', 'success');
        } else {
            const bookId = bookIdInput.value;
            const copyCode = copyCodeInput.value.trim();

            if (!bookId || !copyCode) {
                showMessage('Vui lòng chọn sách và nhập mã bản sao.', 'error');
                return;
            }

            await apiRequest('/book-copies', {
                method: 'POST',
                body: JSON.stringify({
                    bookId,
                    copyCode
                })
            });

            showMessage('Thêm bản sao sách thành công.', 'success');
        }

        closeCopyForm();
        await loadCopies();
    } catch (error) {
        showMessage(error.message, 'error');
    } finally {
        saveCopyButton.disabled = false;
    }
}

copyTableBody.addEventListener('click', event => {
    const button = event.target.closest('.edit-button');

    if (!button) return;

    const copy = allCopies.find(item => item._id === button.dataset.id);

    if (copy) openEditForm(copy);
});

addCopyButton.addEventListener('click', openAddForm);
cancelCopyButton.addEventListener('click', closeCopyForm);
copyForm.addEventListener('submit', handleCopySubmit);

searchButton.addEventListener('click', filterCopies);

searchInput.addEventListener('input', filterCopies);

refreshButton.addEventListener('click', loadCopies);

async function initializeCopiesPage() {
    try {
        await loadBooks();
        await loadCopies();
    } catch (error) {
        showMessage(error.message, 'error');
    }
}

initializeCopiesPage();
