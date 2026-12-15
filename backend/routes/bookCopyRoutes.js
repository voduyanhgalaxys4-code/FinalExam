
const express = require('express');
const router = express.Router();

const {
    getBookCopies,
    createBookCopy,
    updateBookCopy,
    deleteBookCopy
} = require('../controllers/bookCopyController');

const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

router.use(authMiddleware);

// Admin, Librarian và Reader được xem bản sách
router.get('/', getBookCopies);

// Admin và Librarian được thêm bản sách
router.post('/', roleMiddleware('admin', 'librarian'), createBookCopy);

// Admin và Librarian được cập nhật tình trạng
router.put('/:id', roleMiddleware('admin', 'librarian'), updateBookCopy);

// Chỉ Admin được xóa bản sách
router.delete('/:id', roleMiddleware('admin'), deleteBookCopy);

module.exports = router;
