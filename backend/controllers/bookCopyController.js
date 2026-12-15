
const mongoose = require('mongoose');
const BookCopy = require('../models/BookCopy');
const Book = require('../models/Book');
const BorrowRecord = require('../models/BorrowRecord');

// Lấy danh sách bản sao sách
const getBookCopies = async (req, res) => {
    try {
        const { status, bookId } = req.query;
        const filter = {};

        const allowedStatuses = [
            'available',
            'reserved',
            'borrowed',
            'maintenance',
            'lost'
        ];

        if (status) {
            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    message: 'Invalid book copy status.'
                });
            }

            filter.status = status;
        }

        if (bookId) {
            if (!mongoose.isValidObjectId(bookId)) {
                return res.status(400).json({
                    message: 'Invalid book ID.'
                });
            }

            filter.bookId = bookId;
        }

        const copies = await BookCopy.find(filter)
            .populate('bookId', 'title author category')
            .sort({ createdAt: -1 });

        return res.status(200).json(copies);
    } catch (error) {
        return res.status(500).json({
            message: 'Server error.',
            error: error.message
        });
    }
};

// Thêm bản sao sách
const createBookCopy = async (req, res) => {
    try {
        const { bookId, copyCode } = req.body;

        if (!bookId || !copyCode) {
            return res.status(400).json({
                message: 'Book ID and copy code are required.'
            });
        }

        if (!mongoose.isValidObjectId(bookId)) {
            return res.status(400).json({
                message: 'Invalid book ID.'
            });
        }

        if (typeof copyCode !== 'string' || !copyCode.trim()) {
            return res.status(400).json({
                message: 'Copy code must be a non-empty string.'
            });
        }

        const normalizedCode = copyCode.trim();

        const book = await Book.findById(bookId);

        if (!book) {
            return res.status(404).json({
                message: 'Book not found.'
            });
        }

        const existingCopy = await BookCopy.findOne({
            copyCode: normalizedCode
        });

        if (existingCopy) {
            return res.status(409).json({
                message: 'Copy code already exists.'
            });
        }

        const copy = await BookCopy.create({
            bookId,
            copyCode: normalizedCode
        });

        return res.status(201).json({
            message: 'Book copy created successfully.',
            copy
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Copy code already exists.'
            });
        }

        return res.status(400).json({
            message: 'Unable to create book copy.',
            error: error.message
        });
    }
};

// Cập nhật tình trạng bản sao sách
const updateBookCopy = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid book copy ID.'
            });
        }

        const allowedStatuses = [
            'available',
            'reserved',
            'borrowed',
            'maintenance',
            'lost'
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: 'Invalid book copy status.'
            });
        }

        const copy = await BookCopy.findById(id);

        if (!copy) {
            return res.status(404).json({
                message: 'Book copy not found.'
            });
        }

        if (['borrowed', 'reserved'].includes(copy.status)) {
            return res.status(409).json({
                message: 'Cannot manually change a reserved or borrowed copy.'
            });
        }

        // Không cho phép tạo trạng thái mượn/đặt trước thủ công
        if (['borrowed', 'reserved'].includes(status)) {
            return res.status(400).json({
                message: 'Borrowed and reserved statuses must be managed through their respective workflows.'
            });
        }

        copy.status = status;
        await copy.save();

        return res.status(200).json({
            message: 'Book copy updated successfully.',
            copy
        });
    } catch (error) {
        return res.status(400).json({
            message: 'Unable to update book copy.',
            error: error.message
        });
    }
};

// Xóa bản sao sách
const deleteBookCopy = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid book copy ID.'
            });
        }

        const copy = await BookCopy.findById(id);

        if (!copy) {
            return res.status(404).json({
                message: 'Book copy not found.'
            });
        }

        if (copy.status === 'borrowed') {
            return res.status(409).json({
                message: 'Cannot delete a borrowed book copy.'
            });
        }

        if (copy.status === 'reserved') {
            return res.status(409).json({
                message: 'Cannot delete a reserved book copy.'
            });
        }

        const activeBorrow = await BorrowRecord.exists({
            bookCopyId: copy._id,
            status: 'active'
        });

        if (activeBorrow) {
            return res.status(409).json({
                message: 'Cannot delete a book copy with an active borrow record.'
            });
        }

        const deletedCopy = await BookCopy.findOneAndDelete({
            _id: id,
            status: { $nin: ['borrowed', 'reserved'] }
        });

        if (!deletedCopy) {
            return res.status(409).json({
                message: 'Book copy status changed and cannot be deleted.'
            });
        }

        return res.status(200).json({
            message: 'Book copy deleted successfully.'
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Unable to delete book copy.',
            error: error.message
        });
    }
};

module.exports = {
    getBookCopies,
    createBookCopy,
    updateBookCopy,
    deleteBookCopy
};
