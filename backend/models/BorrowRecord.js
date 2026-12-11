const mongoose = require('mongoose');

const borrowRecordSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    bookCopyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'BookCopy',
        required: true
    },
    borrowDate: {
        type: Date,
        default: Date.now,
        required: true
    },
    dueDate: {
        type: Date,
        required: true,
        validate: {
            validator: function (value) {
                return value > this.borrowDate;
            },
            message: 'Due date must be later than borrow date.'
        }
    },
    returnDate: {
        type: Date,
        default: null,
        validate: {
            validator: function (value) {
                return value === null || value >= this.borrowDate;
            },
            message: 'Return date cannot be earlier than borrow date.'
        }
    },
    status: {
        type: String,
        enum: ['active', 'returned'],
        default: 'active'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('BorrowRecord', borrowRecordSchema);
