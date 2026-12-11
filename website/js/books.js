const bookTableBody = document.getElementById('bookTableBody');
const bookForm = document.getElementById('bookForm');
const bookFormPanel = document.getElementById('bookFormPanel');

let books = [];
let editingBookId = null;

const isAdmin = currentUser?.role === 'admin';

if (!isAdmin) {
    document.getElementById('addBookButton').hidden = false;
    document.getElementById('addBookButton').disabled = false;
}

async function loadBooks(search = '') {
    bookTableBody.innerHTML = `
        <tr><td colspan="7" class="empty-cell">Đang tải dữ liệu...</td></tr>
    `;

    try {
        const query = search
            ? `?search=${encodeURIComponent(search)}`
            : '';

        books = await apiRequest(`/books${query}`);

        if (!Array.isArray(books)) {
            throw new Error('Dữ liệu danh sách sách không hợp lệ.');
        }

        renderBooks(books);
        showMessage(`Đã tải ${books.length} đầu sách.`, 'success');
    } catch (error) {
        bookTableBody.innerHTML = `
            <tr><td colspan="7" class="empty-cell">Không thể tải danh sách sách.</td></tr>
        `;
        showMessage(error.message, 'error');
    }
}

function renderBooks(data) {
    if (data.length === 0) {
        bookTableBody.innerHTML = `
            <tr><td colspan="7" class="empty-cell">Không tìm thấy sách nào.</td></tr>
        `;
        return;
    }

    bookTableBody.innerHTML = data.map((book, index) => {
        const actions = `
            <button class="action-button edit-button"
                data-action="edit" data-id="${book._id}">
                SỬA
            </button>
            ${isAdmin ? `
                <button class="action-button delete-button"
                    data-action="delete" data-id="${book._id}">
                    XÓA
                </button>
            ` : ''}
        `;

        return `
            <tr>
                <td>${index + 1}</td>
                <td>${escapeHTML(book.title)}</td>
                <td>${escapeHTML(book.author)}</td>
                <td>${escapeHTML(book.category)}</td>
                <td>${escapeHTML(book.publisher || '--')}</td>
                <td>${book.publishYear ?? '--'}</td>
                <td>${actions}</td>
            </tr>
        `;
    }).join('');
}

function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);
}

function openBookForm(book = null) {
    editingBookId = book ? book._id : null;

    document.getElementById('formTitle').textContent =
        book ? 'CẬP NHẬT SÁCH' : 'THÊM SÁCH MỚI';

    document.getElementById('title').value = book?.title || '';
    document.getElementById('author').value = book?.author || '';
    document.getElementById('category').value = book?.category || '';
    document.getElementById('publisher').value = book?.publisher || '';
    document.getElementById('publishYear').value =
        book?.publishYear ?? '';

    bookFormPanel.hidden = false;
    bookFormPanel.scrollIntoView({ behavior: 'smooth' });
}

function closeBookForm() {
    bookForm.reset();
    editingBookId = null;
    bookFormPanel.hidden = true;
}

document.getElementById('addBookButton').addEventListener('click', () => {
    openBookForm();
});

document.getElementById('cancelFormButton').addEventListener('click', () => {
    closeBookForm();
});

bookForm.addEventListener('submit', async event => {
    event.preventDefault();

    const publishYearValue =
        document.getElementById('publishYear').value.trim();

    const payload = {
        title: document.getElementById('title').value.trim(),
        author: document.getElementById('author').value.trim(),
        category: document.getElementById('category').value.trim(),
        publisher: document.getElementById('publisher').value.trim(),
        publishYear: publishYearValue === ''
            ? null
            : Number(publishYearValue)
    };

    if (!payload.title || !payload.author || !payload.category) {
        showMessage('Vui lòng nhập đầy đủ tên sách, tác giả và thể loại.', 'error');
        return;
    }

    if (
        payload.publishYear !== null &&
        (
            !Number.isInteger(payload.publishYear) ||
            payload.publishYear < 0 ||
            payload.publishYear > new Date().getFullYear()
        )
    ) {
        showMessage('Năm xuất bản không hợp lệ.', 'error');
        return;
    }

    const saveButton = document.getElementById('saveBookButton');
    saveButton.disabled = true;
    saveButton.textContent = 'ĐANG LƯU...';

    try {
        if (editingBookId) {
            await apiRequest(`/books/${editingBookId}`, {
                method: 'PUT',
                body: JSON.stringify(payload)
            });

            showMessage('Cập nhật sách thành công.', 'success');
        } else {
            await apiRequest('/books', {
                method: 'POST',
                body: JSON.stringify(payload)
            });

            showMessage('Thêm sách thành công.', 'success');
        }

        closeBookForm();
        await loadBooks(document.getElementById('searchInput').value.trim());
    } catch (error) {
        showMessage(error.message, 'error');
    } finally {
        saveButton.disabled = false;
        saveButton.textContent = 'LƯU SÁCH';
    }
});

bookTableBody.addEventListener('click', async event => {
    const button = event.target.closest('button[data-action]');

    if (!button) return;

    const book = books.find(item => item._id === button.dataset.id);

    if (!book) {
        showMessage('Không tìm thấy thông tin sách.', 'error');
        return;
    }

    if (button.dataset.action === 'edit') {
        openBookForm(book);
        return;
    }

    if (button.dataset.action === 'delete') {
        if (!isAdmin) {
            showMessage('Chỉ quản trị viên được xóa sách.', 'error');
            return;
        }

        const confirmed = confirm(
            `Bạn có chắc chắn muốn xóa sách "${book.title}" không?`
        );

        if (!confirmed) return;

        button.disabled = true;

        try {
            await apiRequest(`/books/${book._id}`, {
                method: 'DELETE'
            });

            showMessage('Xóa sách thành công.', 'success');
            await loadBooks(document.getElementById('searchInput').value.trim());
        } catch (error) {
            showMessage(error.message, 'error');
            button.disabled = false;
        }
    }
});

document.getElementById('searchButton').addEventListener('click', () => {
    loadBooks(document.getElementById('searchInput').value.trim());
});

document.getElementById('refreshButton').addEventListener('click', () => {
    document.getElementById('searchInput').value = '';
    loadBooks();
});

document.getElementById('searchInput').addEventListener('keydown', event => {
    if (event.key === 'Enter') {
        loadBooks(event.target.value.trim());
    }
});

if (currentUser && currentToken) {
    loadBooks();
}
