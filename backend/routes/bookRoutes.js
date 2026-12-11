
const express = require('express');
const router = express.Router();

const {
    getBooks,
    createBook,
    getBookById,
    updateBook,
    deleteBook
} = require('../controllers/bookController');

const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Tất cả API đều yêu cầu đăng nhập
router.use(authMiddleware);

// Admin, Librarian và Reader được xem danh sách sách
router.get('/', getBooks);

// Chỉ Admin và Librarian được thêm sách
router.post('/', roleMiddleware('admin', 'librarian'), createBook);

// Xem chi tiết sách
router.get('/:id', getBookById);

// Chỉ Admin và Librarian được sửa sách
router.put('/:id', roleMiddleware('admin', 'librarian'), updateBook);

// Chỉ Admin được xóa sách
router.delete('/:id', roleMiddleware('admin'), deleteBook);

module.exports = router;
