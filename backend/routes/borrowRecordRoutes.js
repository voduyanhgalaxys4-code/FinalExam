
const express = require('express');
const router = express.Router();

const {
    getBorrowRecords,
    createBorrowRecord,
    getBorrowRecordById,
    returnBook
} = require('../controllers/borrowRecordController');

const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

router.use(authMiddleware);

// Danh sách phiếu mượn
router.get('/', getBorrowRecords);

// Chỉ Admin và Librarian được tạo phiếu mượn
router.post(
    '/',
    roleMiddleware('admin', 'librarian'),
    createBorrowRecord
);

// Chi tiết phiếu mượn
router.get('/:id', getBorrowRecordById);

// Chỉ Admin và Librarian được xác nhận trả sách
router.put(
    '/:id/return',
    roleMiddleware('admin', 'librarian'),
    returnBook
);

module.exports = router;
