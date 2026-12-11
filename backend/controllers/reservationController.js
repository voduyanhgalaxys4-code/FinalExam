
const mongoose = require('mongoose');
const Reservation = require('../models/Reservation');
const Book = require('../models/Book');
const BookCopy = require('../models/BookCopy');
const BorrowRecord = require('../models/BorrowRecord');

// Lấy danh sách đặt trước
const getReservations = async (req, res) => {
    try {
        const filter = {};

        if (req.user.role === 'reader') {
            filter.userId = req.user.id;
        } else if (req.query.userId) {
            filter.userId = req.query.userId;
        }

        if (req.query.status) {
            filter.status = req.query.status;
        }

        const reservations = await Reservation.find(filter)
            .populate('userId', 'name email')
            .populate('bookId', 'title author category')
            .populate('bookCopyId', 'copyCode status')
            .sort({ createdAt: -1 });

        res.status(200).json(reservations);
    } catch (error) {
        res.status(500).json({
            message: 'Server error.',
            error: error.message
        });
    }
};

// Tạo yêu cầu đặt trước
const createReservation = async (req, res) => {
    try {
        const userId = req.user.id;
        const { bookId } = req.body;

        if (!mongoose.isValidObjectId(bookId)) {
            return res.status(400).json({
                message: 'Valid Book ID is required.'
            });
        }

        const book = await Book.findById(bookId);

        if (!book) {
            return res.status(404).json({
                message: 'Book not found.'
            });
        }

        const existingReservation = await Reservation.findOne({
            userId,
            bookId,
            status: { $in: ['pending', 'approved'] }
        });

        if (existingReservation) {
            return res.status(409).json({
                message: 'You already have an active reservation for this book.'
            });
        }

        const reservation = await Reservation.create({
            userId,
            bookId
        });

        res.status(201).json({
            message: 'Reservation created successfully.',
            reservation
        });
    } catch (error) {
        res.status(500).json({
            message: 'Unable to create reservation.',
            error: error.message
        });
    }
};

// Xử lý yêu cầu đặt trước
const updateReservation = async (req, res) => {
    let allocatedCopyId = null;

    try {
        const { status, dueDate } = req.body;

        const allowedStatuses = [
            'approved',
            'rejected',
            'cancelled',
            'fulfilled'
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: 'Invalid reservation status.'
            });
        }

        const reservation = await Reservation.findById(req.params.id);

        if (!reservation) {
            return res.status(404).json({
                message: 'Reservation not found.'
            });
        }

        const isReader = req.user.role === 'reader';

        if (isReader) {
            if (reservation.userId.toString() !== req.user.id) {
                return res.status(403).json({
                    message: 'You cannot modify another reader’s reservation.'
                });
            }

            if (status !== 'cancelled') {
                return res.status(403).json({
                    message: 'Readers can only cancel reservations.'
                });
            }
        }

const canCancelApproved =
    isReader &&
    reservation.status === 'approved' &&
    status === 'cancelled';

const canFulfillApproved =
    !isReader &&
    reservation.status === 'approved' &&
    status === 'fulfilled';

if (
    reservation.status !== 'pending' &&
    !canCancelApproved &&
    !canFulfillApproved
) {
            return res.status(409).json({
                message: 'This reservation has already been processed.'
            });
        }

        // Duyệt đặt trước: giữ một bản sách còn trống
        if (status === 'approved') {
            const copy = await BookCopy.findOneAndUpdate(
                {
                    bookId: reservation.bookId,
                    status: 'available'
                },
                {
                    $set: { status: 'reserved' }
                },
                {
                    new: true,
                    sort: { createdAt: 1 }
                }
            );

            if (!copy) {
                return res.status(409).json({
                    message: 'No available book copies to reserve.'
                });
            }

            allocatedCopyId = copy._id;
            reservation.bookCopyId = copy._id;
        }

        // Hoàn tất: bàn giao sách và tạo phiếu mượn
        if (status === 'fulfilled') {
            if (!reservation.bookCopyId) {
                return res.status(409).json({
                    message: 'This reservation has no allocated book copy.'
                });
            }

            const finalDueDate = dueDate
                ? new Date(dueDate)
                : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

            if (
                Number.isNaN(finalDueDate.getTime()) ||
                finalDueDate <= new Date()
            ) {
                return res.status(400).json({
                    message: 'Due date must be a valid future date.'
                });
            }

            const copy = await BookCopy.findOneAndUpdate(
                {
                    _id: reservation.bookCopyId,
                    bookId: reservation.bookId,
                    status: 'reserved'
                },
                {
                    $set: { status: 'borrowed' }
                },
                { new: true }
            );

            if (!copy) {
                return res.status(409).json({
                    message: 'Reserved book copy is no longer available.'
                });
            }

            try {
                await BorrowRecord.create({
                    userId: reservation.userId,
                    bookCopyId: copy._id,
                    dueDate: finalDueDate
                });
            } catch (error) {
                await BookCopy.updateOne(
                    { _id: copy._id, status: 'borrowed' },
                    { $set: { status: 'reserved' } }
                );
                throw error;
            }
        }

        // Từ chối hoặc hủy: giải phóng bản sách đã giữ
        if (
            ['rejected', 'cancelled'].includes(status) &&
            reservation.bookCopyId
        ) {
            await BookCopy.updateOne(
                {
                    _id: reservation.bookCopyId,
                    status: 'reserved'
                },
                {
                    $set: { status: 'available' }
                }
            );

            reservation.bookCopyId = null;
        }

        reservation.status = status;
        reservation.processedAt = new Date();

        await reservation.save();

        res.status(200).json({
            message: 'Reservation updated successfully.',
            reservation
        });
    } catch (error) {
        // Hoàn tác bản sách nếu quá trình duyệt bị lỗi
        if (allocatedCopyId) {
            await BookCopy.updateOne(
                {
                    _id: allocatedCopyId,
                    status: 'reserved'
                },
                {
                    $set: { status: 'available' }
                }
            ).catch(() => {});
        }

        res.status(500).json({
            message: 'Unable to update reservation.',
            error: error.message
        });
    }
};

module.exports = {
    getReservations,
    createReservation,
    updateReservation
};
