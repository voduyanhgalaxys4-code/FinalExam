
const mongoose = require('mongoose');
const BorrowRecord = require('../models/BorrowRecord');
const BookCopy = require('../models/BookCopy');
const User = require('../models/User');

// Lấy danh sách phiếu mượn
const getBorrowRecords = async (req, res) => {
    try {
        const filter = {};

        // Reader chỉ được xem phiếu mượn của mình
        if (req.user.role === 'reader') {
            if (
                req.query.userId &&
                req.query.userId !== req.user.id
            ) {
                return res.status(403).json({
                    message: 'You cannot view another reader’s borrow records.'
                });
            }

            filter.userId = req.user.id;
        } else if (req.query.userId) {
            if (!mongoose.isValidObjectId(req.query.userId)) {
                return res.status(400).json({
                    message: 'Invalid user ID.'
                });
            }

            filter.userId = req.query.userId;
        }

        if (req.query.status) {
            const allowedStatuses = ['active', 'returned'];

            if (!allowedStatuses.includes(req.query.status)) {
                return res.status(400).json({
                    message: 'Invalid borrow record status.'
                });
            }

            filter.status = req.query.status;
        }

        const records = await BorrowRecord.find(filter)
            .populate('userId', 'name email')
            .populate({
                path: 'bookCopyId',
                populate: {
                    path: 'bookId',
                    select: 'title author category'
                }
            })
            .sort({ createdAt: -1 });

        const result = records.map(record => {
            const data = record.toObject();

            data.isOverdue =
                data.status === 'active' &&
                new Date(data.dueDate) < new Date();

            return data;
        });

        return res.status(200).json(result);
    } catch (error) {
        return res.status(500).json({
            message: 'Server error.',
            error: error.message
        });
    }
};

// Tạo phiếu mượn
const createBorrowRecord = async (req, res) => {
    let reservedCopyId = null;

    try {
        const { userId, bookCopyId, dueDate } = req.body;

        if (!userId || !bookCopyId || !dueDate) {
            return res.status(400).json({
                message: 'User ID, book copy ID and due date are required.'
            });
        }

        if (
            !mongoose.isValidObjectId(userId) ||
            !mongoose.isValidObjectId(bookCopyId)
        ) {
            return res.status(400).json({
                message: 'Invalid user ID or book copy ID.'
            });
        }

        const parsedDueDate = new Date(dueDate);

        if (
            Number.isNaN(parsedDueDate.getTime()) ||
            parsedDueDate <= new Date()
        ) {
            return res.status(400).json({
                message: 'Due date must be a valid future date.'
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: 'User not found.'
            });
        }

        if (user.role !== 'reader') {
            return res.status(400).json({
                message: 'Only reader accounts can borrow books.'
            });
        }

        const copy = await BookCopy.findOneAndUpdate(
            {
                _id: bookCopyId,
                status: 'available'
            },
            {
                $set: { status: 'borrowed' }
            },
            { new: true }
        );

        if (!copy) {
            const existingCopy = await BookCopy.findById(bookCopyId);

            if (!existingCopy) {
                return res.status(404).json({
                    message: 'Book copy not found.'
                });
            }

            return res.status(409).json({
                message: 'Book copy is not available.'
            });
        }

        reservedCopyId = copy._id;

        const record = await BorrowRecord.create({
            userId,
            bookCopyId,
            dueDate: parsedDueDate,
            status: 'active'
        });

        reservedCopyId = null;

        return res.status(201).json({
            message: 'Borrow record created successfully.',
            record
        });
    } catch (error) {
        // Khôi phục bản sao nếu tạo phiếu mượn thất bại
        if (reservedCopyId) {
            try {
                await BookCopy.updateOne(
                    {
                        _id: reservedCopyId,
                        status: 'borrowed'
                    },
                    {
                        $set: { status: 'available' }
                    }
                );
            } catch (rollbackError) {
                console.error(
                    'Unable to restore book copy:',
                    rollbackError.message
                );
            }
        }

        return res.status(400).json({
            message: 'Unable to create borrow record.',
            error: error.message
        });
    }
};

// Lấy chi tiết phiếu mượn
const getBorrowRecordById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid borrow record ID.'
            });
        }

        const record = await BorrowRecord.findById(id)
            .populate('userId', 'name email')
            .populate({
                path: 'bookCopyId',
                populate: {
                    path: 'bookId',
                    select: 'title author category'
                }
            });

        if (!record) {
            return res.status(404).json({
                message: 'Borrow record not found.'
            });
        }

        if (
            req.user.role === 'reader' &&
            record.userId._id.toString() !== req.user.id
        ) {
            return res.status(403).json({
                message: 'You cannot access another reader’s borrow record.'
            });
        }

        const result = record.toObject();

        result.isOverdue =
            result.status === 'active' &&
            new Date(result.dueDate) < new Date();

        return res.status(200).json(result);
    } catch (error) {
        return res.status(500).json({
            message: 'Server error.',
            error: error.message
        });
    }
};

// Trả sách
const returnBook = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid borrow record ID.'
            });
        }

        const record = await BorrowRecord.findById(id);

        if (!record) {
            return res.status(404).json({
                message: 'Borrow record not found.'
            });
        }

        if (record.status === 'returned') {
            return res.status(409).json({
                message: 'This book has already been returned.'
            });
        }

        // Chỉ đánh dấu trả sách khi bản sao vẫn đang được mượn
        const updatedCopy = await BookCopy.findOneAndUpdate(
            {
                _id: record.bookCopyId,
                status: 'borrowed'
            },
            {
                $set: { status: 'available' }
            },
            { new: true }
        );

        if (!updatedCopy) {
            return res.status(409).json({
                message: 'Book copy is not in borrowed status.'
            });
        }

        const updatedRecord = await BorrowRecord.findOneAndUpdate(
            {
                _id: record._id,
                status: 'active'
            },
            {
                $set: {
                    status: 'returned',
                    returnDate: new Date()
                }
            },
            { new: true }
        );

        if (!updatedRecord) {
            // Khôi phục trạng thái bản sao nếu phiếu không thể cập nhật
            await BookCopy.updateOne(
                {
                    _id: updatedCopy._id,
                    status: 'available'
                },
                {
                    $set: { status: 'borrowed' }
                }
            );

            return res.status(409).json({
                message: 'Borrow record has already been processed.'
            });
        }

        return res.status(200).json({
            message: 'Book returned successfully.',
            record: updatedRecord
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Unable to return book.',
            error: error.message
        });
    }
};

module.exports = {
    getBorrowRecords,
    createBorrowRecord,
    getBorrowRecordById,
    returnBook
};
