const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    author: {
        type: String,
        required: true,
        trim: true
    },
    category: {
        type: String,
        required: true,
        trim: true
    },
    publisher: {
        type: String,
        trim: true,
        default: ''
    },
    publishYear: {
        type: Number,
        default: null,
        min: 0,
        max: new Date().getFullYear(),
        validate: {
            validator: value =>
                value === null || Number.isInteger(value),
            message: 'Publish year must be an integer.'
        }
    },
    description: {
        type: String,
        trim: true,
        default: ''
    },
    coverImage: {
        type: String,
        trim: true,
        default: ''
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Book', bookSchema);
