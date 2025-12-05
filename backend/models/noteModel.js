const mongoose = require("mongoose");

const CommentSchema = new mongoose.Schema({
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    comment_name: {
        type: String,
        required: true
    },
    date: {
        type: Date,
        default: Date.now,
    }
});

const NoteSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    note_detail: {
        type: String,
        required: true
    },
    comments: [CommentSchema],
    date: {
        type: Date,
        default: Date.now,
    },
    status: {
        type: Number,
        required: true,
        enum: [
            0,
            1,
        ],
        default: 0
    },
    show_dash: {
        type: Number,
        required: true,
        enum: [
            0,
            1,
        ],
        default: 0
    },
});

const Notes = mongoose.model("Notes", NoteSchema);

module.exports = Notes;
