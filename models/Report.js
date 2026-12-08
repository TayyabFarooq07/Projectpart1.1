const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['Lost', 'Found'],
        required: true
    },
    item: {
        type: String,
        required: true,
        trim: true,
        maxlength: 80
    },
    location: {
        type: String,
        required: true,
        trim: true,
        maxlength: 80
    },
    date: {
        type: String,
        required: true,
        match: /^\d{4}-\d{2}-\d{2}$/
    },
    details: {
        type: String,
        trim: true,
        maxlength: 300,
        default: ''
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Report', reportSchema);