
const bcrypt = require('bcryptjs');
const User = require('../models/User');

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
        const user = await User.findByIdAndDelete(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: 'User not found.'
            });
        }

        res.status(200).json({
            message: 'User deleted successfully.'
        });
    } catch (error) {
        res.status(400).json({
            message: 'Invalid user ID.'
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
