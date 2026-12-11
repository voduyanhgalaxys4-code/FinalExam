
const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    bookId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Book',
        required: true
    },
    bookCopyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'BookCopy',
        default: null
    },
    status: {
        type: String,
        enum: [
            'pending',
            'approved',
            'rejected',
            'cancelled',
            'fulfilled'
        ],
        default: 'pending'
    },
    processedAt: {
        type: Date,
        default: null
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Reservation', reservationSchema);
