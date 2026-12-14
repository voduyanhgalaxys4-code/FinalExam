
const mongoose = require('mongoose');
const Book = require('../models/Book');
const BookCopy = require('../models/BookCopy');
const BorrowRecord = require('../models/BorrowRecord');
const Reservation = require('../models/Reservation');

// Lấy danh sách đầu sách, hỗ trợ tìm kiếm và lọc
const getBooks = async (req, res) => {
    try {
        const { search, category } = req.query;
        const filter = {};

        if (search) {
            // Escape ký tự đặc biệt để tránh regex injection
            const keyword = String(search)
                .slice(0, 100)
                .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

            filter.$or = [
                { title: { $regex: keyword, $options: 'i' } },
                { author: { $regex: keyword, $options: 'i' } }
            ];
        }

        if (category) {
            filter.category = category;
        }

        const books = await Book.find(filter).sort({
            createdAt: -1
        });

        return res.status(200).json(books);
    } catch (error) {
        return res.status(500).json({
            message: 'Server error.',
            error: error.message
        });
    }
};

// Thêm đầu sách
const createBook = async (req, res) => {
    try {
        const {
            title,
            author,
            category,
            publisher,
            publishYear,
            description,
            coverImage
        } = req.body;

        if (!title || !author || !category) {
            return res.status(400).json({
                message: 'Title, author and category are required.'
            });
        }

        if (
            publishYear !== undefined &&
            publishYear !== null &&
            (!Number.isInteger(Number(publishYear)) ||
                Number(publishYear) < 0 ||
                Number(publishYear) > new Date().getFullYear())
        ) {
            return res.status(400).json({
                message: 'Invalid publish year.'
            });
        }

        const book = await Book.create({
            title,
            author,
            category,
            publisher,
            publishYear,
            description,
            coverImage
        });

        return res.status(201).json({
            message: 'Book created successfully.',
            book
        });
    } catch (error) {
        return res.status(400).json({
            message: 'Unable to create book.',
            error: error.message
        });
    }
};

// Lấy chi tiết đầu sách
const getBookById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid book ID.'
            });
        }

        const book = await Book.findById(id);

        if (!book) {
            return res.status(404).json({
                message: 'Book not found.'
            });
        }

        return res.status(200).json(book);
    } catch (error) {
        return res.status(500).json({
            message: 'Server error.'
        });
    }
};

// Cập nhật đầu sách
const updateBook = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid book ID.'
            });
        }

        const allowedFields = [
            'title',
            'author',
            'category',
            'publisher',
            'publishYear',
            'description',
            'coverImage'
        ];

        const updateData = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        }

        if (
            updateData.publishYear !== undefined &&
            updateData.publishYear !== null &&
            (!Number.isInteger(Number(updateData.publishYear)) ||
                Number(updateData.publishYear) < 0 ||
                Number(updateData.publishYear) > new Date().getFullYear())
        ) {
            return res.status(400).json({
                message: 'Invalid publish year.'
            });
        }

        const book = await Book.findByIdAndUpdate(
            id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        );

        if (!book) {
            return res.status(404).json({
                message: 'Book not found.'
            });
        }

        return res.status(200).json({
            message: 'Book updated successfully.',
            book
        });
    } catch (error) {
        return res.status(400).json({
            message: 'Unable to update book.',
            error: error.message
        });
    }
};

// Xóa đầu sách
const deleteBook = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid book ID.'
            });
        }

        const book = await Book.findById(id);

        if (!book) {
            return res.status(404).json({
                message: 'Book not found.'
            });
        }

        const copies = await BookCopy.find({
            bookId: book._id
        }).select('_id');

        const copyIds = copies.map(copy => copy._id);

        // Kiểm tra toàn bộ lịch sử mượn
        const [
            borrowRecords,
            reservations
        ] = await Promise.all([
            BorrowRecord.countDocuments({
                bookCopyId: { $in: copyIds }
            }),
            Reservation.countDocuments({
                bookId: book._id
            })
        ]);

        if (borrowRecords > 0 || reservations > 0) {
            return res.status(409).json({
                message: 'Cannot delete book because library history exists.',
                details: {
                    borrowRecords,
                    reservations
                }
            });
        }

        await BookCopy.deleteMany({
            bookId: book._id
        });

        await Book.findByIdAndDelete(book._id);

        return res.status(200).json({
            message: 'Book deleted successfully.'
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Unable to delete book.',
            error: error.message
        });
    }
};

module.exports = {
    getBooks,
    createBook,
    getBookById,
    updateBook,
    deleteBook
};
