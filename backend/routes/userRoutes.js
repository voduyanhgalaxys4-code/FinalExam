
const express = require('express');
const router = express.Router();

const {
    getUsers,
    createUser,
    getUserById,
    updateUser,
    deleteUser
} = require('../controllers/userController');

const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Tất cả API người dùng đều yêu cầu đăng nhập
router.use(authMiddleware);

// Chỉ Admin và Librarian được xem danh sách
router.get('/', roleMiddleware('admin', 'librarian'), getUsers);

// Chỉ Admin được tạo tài khoản
router.post('/', roleMiddleware('admin'), createUser);

// Xem chi tiết người dùng
router.get('/:id', roleMiddleware('admin', 'librarian'), getUserById);

// Chỉ Admin được cập nhật tài khoản
router.put('/:id', roleMiddleware('admin'), updateUser);

// Chỉ Admin được xóa tài khoản
router.delete('/:id', roleMiddleware('admin'), deleteUser);

module.exports = router;
