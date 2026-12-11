const User = require('../models/User');
const Book = require('../models/Book');
const BookCopy = require('../models/BookCopy');
const BorrowRecord = require('../models/BorrowRecord');
const Reservation = require('../models/Reservation');
const RenewalRequest = require('../models/RenewalRequest');

// Thống kê Dashboard
const getDashboard = async (req, res) => {
    try {
        const today = new Date();

        const [
            totalUsers,
            totalReaders,
            totalBooks,
            totalCopies,
            availableCopies,
            borrowedCopies,
            activeBorrows,
            overdueBorrows,
            pendingReservations,
            pendingRenewals
        ] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ role: 'reader' }),
            Book.countDocuments(),
            BookCopy.countDocuments(),
            BookCopy.countDocuments({ status: 'available' }),
            BookCopy.countDocuments({ status: 'borrowed' }),
            BorrowRecord.countDocuments({ status: 'active' }),
            BorrowRecord.countDocuments({
                status: 'active',
                dueDate: { $lt: today }
            }),
            Reservation.countDocuments({ status: 'pending' }),
            RenewalRequest.countDocuments({ status: 'pending' })
        ]);

        res.status(200).json({
            message: 'Dashboard statistics retrieved successfully.',
            statistics: {
                totalUsers,
                totalReaders,
                totalBooks,
                totalCopies,
                availableCopies,
                borrowedCopies,
                activeBorrows,
                overdueBorrows,
                pendingReservations,
                pendingRenewals
            }
        });
    } catch (error) {
        console.error('Dashboard statistics error:', error);

        res.status(500).json({
            message: 'Unable to retrieve dashboard statistics.'
        });
    }
};

module.exports = { getDashboard };
