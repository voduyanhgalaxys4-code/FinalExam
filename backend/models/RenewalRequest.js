const mongoose = require('mongoose');

const renewalRequestSchema = new mongoose.Schema({
    borrowRecordId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'BorrowRecord',
        required: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    requestedDueDate: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'processing', 'approved', 'rejected', 'cancelled'],
        default: 'pending'
    },
    processedAt: {
        type: Date,
        default: null
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('RenewalRequest', renewalRequestSchema);
