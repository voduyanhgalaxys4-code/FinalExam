const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const BorrowRecord = require('../models/BorrowRecord');
const Reservation = require('../models/Reservation');
const RenewalRequest = require('../models/RenewalRequest');

const allowedRoles = ['admin', 'librarian', 'reader'];

// Lấy danh sách người dùng
const getUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select('-password')
            .sort({ createdAt: -1 });

        res.status(200).json(users);
    } catch (error) {
        console.error('Get users error:', error);

        res.status(500).json({
            message: 'Unable to retrieve users.'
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

        if (
            typeof name !== 'string' ||
            !name.trim() ||
            typeof email !== 'string' ||
            !email.trim() ||
            typeof password !== 'string' ||
            !password
        ) {
            return res.status(400).json({
                message: 'Name, email and password are required.'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: 'Password must contain at least 6 characters.'
            });
        }

        if (role && !allowedRoles.includes(role)) {
            return res.status(400).json({
                message: 'Invalid user role.'
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: 'Email already exists.'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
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
        console.error('Create user error:', error);

        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Email already exists.'
            });
        }

        if (error.name === 'ValidationError') {
            return res.status(400).json({
                message: 'Invalid user information.'
            });
        }

        res.status(500).json({
            message: 'Unable to create user.'
        });
    }
};

// Lấy chi tiết người dùng
const getUserById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid user ID.'
            });
        }

        const user = await User.findById(id)
            .select('-password');

        if (!user) {
            return res.status(404).json({
                message: 'User not found.'
            });
        }

        res.status(200).json(user);
    } catch (error) {
        console.error('Get user error:', error);

        res.status(500).json({
            message: 'Unable to retrieve user.'
        });
    }
};

// Cập nhật người dùng
const updateUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid user ID.'
            });
        }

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

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                message: 'No valid fields provided for update.'
            });
        }

        if (
            updateData.name !== undefined &&
            (typeof updateData.name !== 'string' ||
                !updateData.name.trim())
        ) {
            return res.status(400).json({
                message: 'Name must be a non-empty string.'
            });
        }

        if (updateData.name !== undefined) {
            updateData.name = updateData.name.trim();
        }

        if (updateData.email !== undefined) {
            if (
                typeof updateData.email !== 'string' ||
                !updateData.email.trim()
            ) {
                return res.status(400).json({
                    message: 'Invalid email address.'
                });
            }

            updateData.email = updateData.email.toLowerCase().trim();

            const existingUser = await User.findOne({
                email: updateData.email,
                _id: { $ne: id }
            });

            if (existingUser) {
                return res.status(409).json({
                    message: 'Email already exists.'
                });
            }
        }

        if (
            updateData.role !== undefined &&
            !allowedRoles.includes(updateData.role)
        ) {
            return res.status(400).json({
                message: 'Invalid user role.'
            });
        }

        const currentUser = await User.findById(id);

        if (!currentUser) {
            return res.status(404).json({
                message: 'User not found.'
            });
        }

        // Không cho phép hạ quyền Admin cuối cùng
        if (
            currentUser.role === 'admin' &&
            updateData.role &&
            updateData.role !== 'admin'
        ) {
            const adminCount = await User.countDocuments({
                role: 'admin'
            });

            if (adminCount <= 1) {
                return res.status(409).json({
                    message: 'Cannot demote the last administrator.'
                });
            }
        }

        const user = await User.findByIdAndUpdate(
            id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        ).select('-password');

        res.status(200).json({
            message: 'User updated successfully.',
            user
        });
    } catch (error) {
        console.error('Update user error:', error);

        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Email already exists.'
            });
        }

        if (error.name === 'ValidationError') {
            return res.status(400).json({
                message: 'Invalid user information.'
            });
        }

        res.status(500).json({
            message: 'Unable to update user.'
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
            BorrowRecord.countDocuments({ userId: id }),
            Reservation.countDocuments({ userId: id }),
            RenewalRequest.countDocuments({ userId: id })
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

        res.status(200).json({
            message: 'User deleted successfully.'
        });
    } catch (error) {
        console.error('Delete user error:', error);

        res.status(500).json({
            message: 'Unable to delete user.'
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
