
const mongoose = require('mongoose');
const Reservation = require('../models/Reservation');
const Book = require('../models/Book');
const BookCopy = require('../models/BookCopy');
const BorrowRecord = require('../models/BorrowRecord');

const allowedStatuses = [
    'pending',
    'approved',
    'rejected',
    'cancelled',
    'fulfilled'
];

const staffRoles = ['admin', 'librarian'];

// Lấy danh sách đặt trước
const getReservations = async (req, res) => {
    try {
        const filter = {};

        if (req.user.role === 'reader') {
            filter.userId = req.user.id;

            if (
                req.query.userId &&
                req.query.userId !== req.user.id
            ) {
                return res.status(403).json({
                    message: 'You cannot view another reader’s reservations.'
                });
            }
        } else if (staffRoles.includes(req.user.role)) {
            if (req.query.userId) {
                if (!mongoose.isValidObjectId(req.query.userId)) {
                    return res.status(400).json({
                        message: 'Invalid user ID.'
                    });
                }

                filter.userId = req.query.userId;
            }
        } else {
            return res.status(403).json({
                message: 'Access denied.'
            });
        }

        if (req.query.status) {
            if (!allowedStatuses.includes(req.query.status)) {
                return res.status(400).json({
                    message: 'Invalid reservation status.'
                });
            }

            filter.status = req.query.status;
        }

        const reservations = await Reservation.find(filter)
            .populate('userId', 'name email')
            .populate('bookId', 'title author category')
            .populate('bookCopyId', 'copyCode status')
            .sort({ createdAt: -1 });

        return res.status(200).json(reservations);
    } catch (error) {
        console.error('Get reservations error:', error);

        return res.status(500).json({
            message: 'Unable to retrieve reservations.'
        });
    }
};

// Tạo yêu cầu đặt trước
const createReservation = async (req, res) => {
    try {
        if (req.user.role !== 'reader') {
            return res.status(403).json({
                message: 'Only readers can create reservations.'
            });
        }

        const { bookId } = req.body;

        if (!mongoose.isValidObjectId(bookId)) {
            return res.status(400).json({
                message: 'Valid book ID is required.'
            });
        }

        const book = await Book.findById(bookId);

        if (!book) {
            return res.status(404).json({
                message: 'Book not found.'
            });
        }

        // Kiểm tra yêu cầu đặt trước đang hoạt động
        const existingReservation = await Reservation.findOne({
            userId: req.user.id,
            bookId,
            status: { $in: ['pending', 'approved'] }
        });

        if (existingReservation) {
            return res.status(409).json({
                message: 'You already have an active reservation for this book.'
            });
        }

        // Lấy các bản sao thuộc cuốn sách
        const bookCopies = await BookCopy.find({
            bookId
        }).select('_id');

        const bookCopyIds = bookCopies.map(copy => copy._id);

        // Kiểm tra độc giả có đang mượn cuốn sách này không
        const activeBorrow = await BorrowRecord.findOne({
            userId: req.user.id,
            bookCopyId: { $in: bookCopyIds },
            status: 'active'
        });

        if (activeBorrow) {
            return res.status(409).json({
                message: 'You already have an active borrow record for this book.'
            });
        }

        // Tạo yêu cầu đặt trước
        const reservation = await Reservation.create({
            userId: req.user.id,
            bookId
        });

        return res.status(201).json({
            message: 'Reservation created successfully.',
            reservation
        });
    } catch (error) {
        console.error('Create reservation error:', error);

        return res.status(500).json({
            message: 'Unable to create reservation.'
        });
    }
};

// Cập nhật yêu cầu đặt trước
const updateReservation = async (req, res) => {
    let allocatedCopyId = null;
    let borrowedCopyId = null;
    let claimedFulfillment = false;

    try {
        const { id } = req.params;
        const { status, dueDate } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid reservation ID.'
            });
        }

        const reservation = await Reservation.findById(id);

        if (!reservation) {
            return res.status(404).json({
                message: 'Reservation not found.'
            });
        }

        const isReader = req.user.role === 'reader';
        const isStaff = staffRoles.includes(req.user.role);

        if (!isReader && !isStaff) {
            return res.status(403).json({
                message: 'Access denied.'
            });
        }

        if (!['approved', 'rejected', 'cancelled', 'fulfilled'].includes(status)) {
            return res.status(400).json({
                message: 'Invalid reservation status.'
            });
        }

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

            if (!['pending', 'approved'].includes(reservation.status)) {
                return res.status(409).json({
                    message: 'This reservation cannot be cancelled.'
                });
            }
        } else {
            if (status === 'approved' || status === 'rejected') {
                if (reservation.status !== 'pending') {
                    return res.status(409).json({
                        message: 'Only pending reservations can be processed.'
                    });
                }
            }

            if (
                status === 'fulfilled' &&
                reservation.status !== 'approved'
            ) {
                return res.status(409).json({
                    message: 'Only approved reservations can be fulfilled.'
                });
            }

            if (status === 'cancelled') {
                return res.status(403).json({
                    message: 'Only readers can cancel their reservations.'
                });
            }
        }

        // Duyệt đặt trước: nhận quyền xử lý yêu cầu trước
        if (status === 'approved') {
            const claimedReservation = await Reservation.findOneAndUpdate(
                {
                    _id: id,
                    status: 'pending'
                },
                {
                    $set: {
                        status: 'approved',
                        processedAt: new Date()
                    }
                },
                { new: true }
            );

            if (!claimedReservation) {
                return res.status(409).json({
                    message: 'This reservation has already been processed.'
                });
            }

            // Giữ một bản sao còn trống
            const copy = await BookCopy.findOneAndUpdate(
                {
                    bookId: claimedReservation.bookId,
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
                await Reservation.updateOne(
                    {
                        _id: id,
                        status: 'approved'
                    },
                    {
                        $set: {
                            status: 'pending',
                            processedAt: null
                        }
                    }
                );

                return res.status(409).json({
                    message: 'No available book copies to reserve.'
                });
            }

            allocatedCopyId = copy._id;

            const updatedReservation = await Reservation.findOneAndUpdate(
                {
                    _id: id,
                    status: 'approved',
                    bookCopyId: null
                },
                {
                    $set: { bookCopyId: copy._id }
                },
                { new: true }
            );

            if (!updatedReservation) {
                await BookCopy.updateOne(
                    {
                        _id: copy._id,
                        status: 'reserved'
                    },
                    {
                        $set: { status: 'available' }
                    }
                );

                allocatedCopyId = null;

                return res.status(409).json({
                    message: 'Reservation changed before copy allocation.'
                });
            }

            allocatedCopyId = null;

            return res.status(200).json({
                message: 'Reservation approved successfully.',
                reservation: updatedReservation
            });
        }

        // Từ chối yêu cầu đặt trước
        if (status === 'rejected') {
            const updatedReservation = await Reservation.findOneAndUpdate(
                {
                    _id: id,
                    status: 'pending'
                },
                {
                    $set: {
                        status: 'rejected',
                        processedAt: new Date()
                    }
                },
                { new: true }
            );

            if (!updatedReservation) {
                return res.status(409).json({
                    message: 'This reservation has already been processed.'
                });
            }

            return res.status(200).json({
                message: 'Reservation rejected successfully.',
                reservation: updatedReservation
            });
        }

        // Hủy yêu cầu đặt trước
        if (status === 'cancelled') {
            const previousStatus = reservation.status;

            const cancelledReservation = await Reservation.findOneAndUpdate(
                {
                    _id: id,
                    status: previousStatus
                },
                {
                    $set: {
                        status: 'cancelled',
                        processedAt: new Date()
                    }
                },
                { new: true }
            );

            if (!cancelledReservation) {
                return res.status(409).json({
                    message: 'This reservation has already been processed.'
                });
            }

            if (cancelledReservation.bookCopyId) {
                await BookCopy.updateOne(
                    {
                        _id: cancelledReservation.bookCopyId,
                        status: 'reserved'
                    },
                    {
                        $set: { status: 'available' }
                    }
                );
            }

            return res.status(200).json({
                message: 'Reservation cancelled successfully.',
                reservation: cancelledReservation
            });
        }

        // Hoàn tất: nhân viên bàn giao sách và tạo phiếu mượn
        if (status === 'fulfilled') {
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

            // Khóa yêu cầu bằng cập nhật trạng thái có điều kiện
            const claimedReservation = await Reservation.findOneAndUpdate(
                {
                    _id: id,
                    status: 'approved',
                    bookCopyId: { $ne: null }
                },
                {
                    $set: {
                        status: 'fulfilled',
                        processedAt: new Date()
                    }
                },
                { new: true }
            );

            if (!claimedReservation) {
                return res.status(409).json({
                    message: 'Reservation is no longer available for fulfillment.'
                });
            }

            claimedFulfillment = true;

            const copy = await BookCopy.findOneAndUpdate(
                {
                    _id: claimedReservation.bookCopyId,
                    bookId: claimedReservation.bookId,
                    status: 'reserved'
                },
                {
                    $set: { status: 'borrowed' }
                },
                { new: true }
            );

            if (!copy) {
                await Reservation.updateOne(
                    {
                        _id: id,
                        status: 'fulfilled'
                    },
                    {
                        $set: {
                            status: 'approved',
                            processedAt: null
                        }
                    }
                );

                claimedFulfillment = false;

                return res.status(409).json({
                    message: 'Reserved book copy is no longer available.'
                });
            }

            borrowedCopyId = copy._id;

            await BorrowRecord.create({
                userId: claimedReservation.userId,
                bookCopyId: copy._id,
                dueDate: finalDueDate
            });

            claimedFulfillment = false;
            borrowedCopyId = null;

            return res.status(200).json({
                message: 'Reservation fulfilled and borrow record created successfully.',
                reservation: claimedReservation
            });
        }
    } catch (error) {
        console.error('Update reservation error:', error);

        // Hoàn tác nếu tạo phiếu mượn thất bại
        if (borrowedCopyId) {
            await BookCopy.updateOne(
                {
                    _id: borrowedCopyId,
                    status: 'borrowed'
                },
                {
                    $set: { status: 'reserved' }
                }
            ).catch(() => {});
        }

        if (claimedFulfillment) {
            await Reservation.updateOne(
                {
                    _id: req.params.id,
                    status: 'fulfilled'
                },
                {
                    $set: {
                        status: 'approved',
                        processedAt: null
                    }
                }
            ).catch(() => {});
        }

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

        return res.status(500).json({
            message: 'Unable to update reservation.'
        });
    }
};

module.exports = {
    getReservations,
    createReservation,
    updateReservation
};
