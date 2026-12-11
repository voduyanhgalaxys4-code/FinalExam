
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const BorrowRecord = require('../models/BorrowRecord');
const Reservation = require('../models/Reservation');
const RenewalRequest = require('../models/RenewalRequest');

// Lấy danh sách người dùng
const getUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password');

        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({
            message: 'Server error.',
            error: error.message
        });
    }
};

// Tạo tài khoản
const createUser = async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            role,
            phone,
            address
        } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'Name, email and password are required.'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: 'Password must contain at least 6 characters.'
            });
        }

        const allowedRoles = ['admin', 'librarian', 'reader'];

        if (role && !allowedRoles.includes(role)) {
            return res.status(400).json({
                message: 'Invalid user role.'
            });
        }

        const existingUser = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (existingUser) {
            return res.status(409).json({
                message: 'Email already exists.'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: role || 'reader',
            phone,
            address
        });

        res.status(201).json({
            message: 'User created successfully.',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                phone: user.phone,
                address: user.address
            }
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server error.',
            error: error.message
        });
    }
};

// Lấy chi tiết người dùng
const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .select('-password');

        if (!user) {
            return res.status(404).json({
                message: 'User not found.'
            });
        }

        res.status(200).json(user);
    } catch (error) {
        res.status(400).json({
            message: 'Invalid user ID.'
        });
    }
};

// Cập nhật người dùng
const updateUser = async (req, res) => {
    try {
        const allowedFields = [
            'name',
            'email',
            'role',
            'phone',
            'address'
        ];

        const updateData = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        }

        if (updateData.email) {
            updateData.email = updateData.email.toLowerCase().trim();

            const existingUser = await User.findOne({
                email: updateData.email,
                _id: { $ne: req.params.id }
            });

            if (existingUser) {
                return res.status(409).json({
                    message: 'Email already exists.'
                });
            }
        }

        const user = await User.findByIdAndUpdate(
            req.params.id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        ).select('-password');

        if (!user) {
            return res.status(404).json({
                message: 'User not found.'
            });
        }

        res.status(200).json({
            message: 'User updated successfully.',
            user
        });
    } catch (error) {
        res.status(400).json({
            message: 'Unable to update user.',
            error: error.message
        });
    }
};

// Xóa người dùng
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid user ID.'
            });
        }

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                message: 'User not found.'
            });
        }

        // Không cho phép xóa quản trị viên cuối cùng
        if (user.role === 'admin') {
            const adminCount = await User.countDocuments({
                role: 'admin'
            });

            if (adminCount <= 1) {
                return res.status(409).json({
                    message: 'Cannot delete the last administrator.'
                });
            }
        }

        // Kiểm tra toàn bộ lịch sử thư viện
        const [
            borrowRecords,
            reservations,
            renewalRequests
        ] = await Promise.all([
            BorrowRecord.countDocuments({
                userId: id
            }),
            Reservation.countDocuments({
                userId: id
            }),
            RenewalRequest.countDocuments({
                userId: id
            })
        ]);

        if (
            borrowRecords > 0 ||
            reservations > 0 ||
            renewalRequests > 0
        ) {
            return res.status(409).json({
                message: 'Cannot delete user because library history exists.',
                details: {
                    borrowRecords,
                    reservations,
                    renewalRequests
                }
            });
        }

        await User.findByIdAndDelete(id);

        return res.status(200).json({
            message: 'User deleted successfully.'
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Unable to delete user.',
            error: error.message
        });
    }
};

module.exports = {
    getUsers,
    createUser,
    getUserById,
    updateUser,
    deleteUser
};
