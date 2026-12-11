
const express = require('express');
const router = express.Router();

const {
    getReservations,
    createReservation,
    updateReservation
} = require('../controllers/reservationController');

const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

router.use(authMiddleware);

// Danh sách đặt trước
router.get('/', getReservations);

// Độc giả tạo yêu cầu đặt trước
router.post(
    '/',
    roleMiddleware('reader'),
    createReservation
);

// Nhân viên xử lý, độc giả được hủy yêu cầu của mình
router.put(
    '/:id',
    updateReservation
);

module.exports = router;
