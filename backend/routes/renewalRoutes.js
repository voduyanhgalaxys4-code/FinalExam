
const express = require('express');
const router = express.Router();

const {
    getRenewals,
    createRenewal,
    updateRenewal
} = require('../controllers/renewalController');

const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

router.use(authMiddleware);

// Danh sách yêu cầu gia hạn
router.get('/', getRenewals);

// Độc giả tạo yêu cầu gia hạn
router.post(
    '/',
    roleMiddleware('reader'),
    createRenewal
);

// Chỉ Admin và Librarian được duyệt hoặc từ chối
router.put(
    '/:id',
    roleMiddleware('admin', 'librarian'),
    updateRenewal
);

module.exports = router;
