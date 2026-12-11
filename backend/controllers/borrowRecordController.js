
const BorrowRecord = require('../models/BorrowRecord');
const BookCopy = require('../models/BookCopy');

// Lấy danh sách phiếu mượn
const getBorrowRecords = async (req, res) => {
    try {
        const filter = {};

        // Reader chỉ được xem phiếu mượn của mình
        if (req.user.role === 'reader') {
            filter.userId = req.user.id;
        } else if (req.query.userId) {
            filter.userId = req.query.userId;
        }

        if (req.query.status) {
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

        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({
            message: 'Server error.',
            error: error.message
        });
    }
};

// Tạo phiếu mượn
const createBorrowRecord = async (req, res) => {
    try {
        const { userId, bookCopyId, dueDate } = req.body;

        if (!userId || !bookCopyId || !dueDate) {
            return res.status(400).json({
                message: 'User ID, book copy ID and due date are required.'
            });
        }

        if (new Date(dueDate) <= new Date()) {
            return res.status(400).json({
                message: 'Due date must be in the future.'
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

        try {
            const record = await BorrowRecord.create({
                userId,
                bookCopyId,
                dueDate,
                status: 'active'
            });

            return res.status(201).json({
                message: 'Borrow record created successfully.',
                record
            });
        } catch (error) {
            await BookCopy.updateOne(
                { _id: copy._id, status: 'borrowed' },
                { $set: { status: 'available' } }
            );

            throw error;
        }
    } catch (error) {
        res.status(400).json({
            message: 'Unable to create borrow record.',
            error: error.message
        });
    }
};

// Lấy chi tiết phiếu mượn
const getBorrowRecordById = async (req, res) => {
    try {
        const record = await BorrowRecord.findById(req.params.id)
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

        res.status(200).json(result);
    } catch (error) {
        res.status(400).json({
            message: 'Invalid borrow record ID.'
        });
    }
};

// Trả sách
const returnBook = async (req, res) => {
    try {
        const record = await BorrowRecord.findById(req.params.id);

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
            return res.status(409).json({
                message: 'Borrow record has already been processed.'
            });
        }

        await BookCopy.updateOne(
            {
                _id: record.bookCopyId,
                status: 'borrowed'
            },
            {
                $set: { status: 'available' }
            }
        );

        res.status(200).json({
            message: 'Book returned successfully.',
            record: updatedRecord
        });
    } catch (error) {
        res.status(400).json({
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
