
const BookCopy = require('../models/BookCopy');
const Book = require('../models/Book');

// Lấy danh sách bản sách
const getBookCopies = async (req, res) => {
    try {
        const { status, bookId } = req.query;
        const filter = {};

        if (status) {
            filter.status = status;
        }

        if (bookId) {
            filter.bookId = bookId;
        }

        const copies = await BookCopy.find(filter)
            .populate('bookId', 'title author category')
            .sort({ createdAt: -1 });

        res.status(200).json(copies);
    } catch (error) {
        res.status(500).json({
            message: 'Server error.',
            error: error.message
        });
    }
};

// Thêm bản sách
const createBookCopy = async (req, res) => {
    try {
        const { bookId, copyCode } = req.body;

        if (!bookId || !copyCode) {
            return res.status(400).json({
                message: 'Book ID and copy code are required.'
            });
        }

        if (!await Book.findById(bookId)) {
            return res.status(404).json({
                message: 'Book not found.'
            });
        }

        const existingCopy = await BookCopy.findOne({
            copyCode: copyCode.trim()
        });

        if (existingCopy) {
            return res.status(409).json({
                message: 'Copy code already exists.'
            });
        }

        const copy = await BookCopy.create({
            bookId,
            copyCode
        });

        res.status(201).json({
            message: 'Book copy created successfully.',
            copy
        });
    } catch (error) {
        res.status(400).json({
            message: 'Unable to create book copy.',
            error: error.message
        });
    }
};

// Cập nhật tình trạng bản sách
const updateBookCopy = async (req, res) => {
    try {
        const { status } = req.body;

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

        const copy = await BookCopy.findById(req.params.id);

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

        copy.status = status;
        await copy.save();

        res.status(200).json({
            message: 'Book copy updated successfully.',
            copy
        });
    } catch (error) {
        res.status(400).json({
            message: 'Invalid book copy ID.',
            error: error.message
        });
    }
};

module.exports = {
    getBookCopies,
    createBookCopy,
    updateBookCopy
};
