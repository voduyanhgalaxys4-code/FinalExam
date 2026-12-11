
const express = require('express');
const router = express.Router();

const { getDashboard } = require('../controllers/dashboardController');

const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Chỉ Admin và Librarian được xem Dashboard
router.get(
    '/',
    authMiddleware,
    roleMiddleware('admin', 'librarian'),
    getDashboard
);

module.exports = router;
