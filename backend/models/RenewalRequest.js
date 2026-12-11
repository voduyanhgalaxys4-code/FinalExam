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
        required: true,
        validate: {
            validator: function (value) {
                return !Number.isNaN(value.getTime());
            },
            message: 'Requested due date must be valid.'
        }
    },
    status: {
        type: String,
        enum: ['pending', 'processing', 'approved', 'rejected', 'cancelled'],
        default: 'pending'
    },
    processedAt: {
        type: Date,
        default: null,
        validate: {
            validator: value =>
                value === null || !Number.isNaN(value.getTime()),
            message: 'Processed date must be valid.'
        }
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('RenewalRequest', renewalRequestSchema);
