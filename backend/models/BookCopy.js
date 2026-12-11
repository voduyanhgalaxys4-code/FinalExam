const mongoose = require('mongoose');

const bookCopySchema = new mongoose.Schema({
    bookId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Book',
        required: true
    },
    copyCode: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    status: {
        type: String,
        enum: ['available', 'reserved', 'borrowed', 'maintenance', 'lost'],
        default: 'available'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('BookCopy', bookCopySchema);
