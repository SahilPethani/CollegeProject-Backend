const { StatusCodes } = require("http-status-codes");
const ErrorHandler = require("../middleware/errorhander");
const Notes = require('../models/noteModel');
const { soketGetOneNotes } = require("../utils/soketApis");

const addNote = async (req, res, next) => {
    try {
        const { title, note_detail } = req.body;
        const newNote = new Notes({
            title,
            note_detail
        });

        const savedNote = await newNote.save();
        res.status(201).json({
            status: 201,
            success: true,
            message: 'Note added successfully',
            data: savedNote
        });
    } catch (error) {
        return next(new ErrorHandler(error, StatusCodes.INTERNAL_SERVER_ERROR));
    }
}

const getAllNotes = async (req, res, next) => {
    try {
        let { page_no, items_per_page, show_dash, status } = req.query;
        page_no = parseInt(page_no) || 1;
        items_per_page = parseInt(items_per_page) || 10;

        const totalNotes = await Notes.countDocuments();
        const totalPages = Math.ceil(totalNotes / items_per_page);

        const query = {};

        if (status) {
            query.status = status;
        }

        if (show_dash) {
            query.show_dash = show_dash;
        }
        const notes = await Notes.find(query)
            .skip((page_no - 1) * items_per_page)
            .limit(items_per_page)
            .populate('comments.employeeId', '_id first_name last_name');

        const formattedNotes = notes.map(note => ({
            _id: note._id,
            title: note.title,
            note_detail: note.note_detail,
            comments: note.comments.map(comment => ({
                _id: comment._id,
                comment_name: comment.comment_name,
                date: comment?.date,
                employee: {
                    id: comment?.employeeId?._id || '1',
                    firstName: comment?.employeeId?.first_name || 'admin',
                    lastName: comment?.employeeId?.last_name || 'admin'
                }
            })),
            date: note.date,
            status: note.status,
            show_dash: note.show_dash
        }));

        res.status(200).json({
            status: StatusCodes.OK,
            success: true,
            data: formattedNotes,
            pagination: {
                totalNotes,
                totalPages,
                currentPage: page_no,
                itemsPerPage: items_per_page
            }
        });
    } catch (error) {
        return next(new ErrorHandler(error, StatusCodes.INTERNAL_SERVER_ERROR));
    }
}

const getOneNotes = async (req, res, next) => {
    try {
        const { id } = req.params;
        const note = await Notes.findById(id).populate('comments.employeeId', 'first_name last_name avatar');

        if (!note) {
            return res.status(404).json({
                status: 404,
                success: false,
                message: 'Note not found'
            });
        }

        await soketGetOneNotes(id)

        const formattedComments = note.comments.map(comment => ({
            _id: comment._id,
            comment_name: comment.comment_name,
            date: comment.date,
            employee: {
                id: comment?.employeeId?._id || '1',
                firstName: comment?.employeeId?.first_name || 'admin',
                lastName: comment?.employeeId?.last_name || 'admin'
            }
        }));

        res.status(200).json({
            status: 200,
            success: true,
            data: {
                _id: note._id,
                title: note.title,
                note_detail: note.note_detail,
                show_dash: note.show_dash,
                comments: formattedComments,
                date: note.date,
                status: note.status
            }
        });
    } catch (error) {
        return next(new ErrorHandler(error, StatusCodes.INTERNAL_SERVER_ERROR));
    }
}

const editNotes = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { title, note_detail, show_dash } = req.body;

        const updatedNote = await Notes.findByIdAndUpdate(id, { title, note_detail, show_dash }, { new: true });

        if (!updatedNote) {
            return res.status(404).json({
                status: 404,
                success: false,
                message: 'Note not found'
            });
        }

        res.status(200).json({
            status: 200,
            success: true,
            message: 'Note updated successfully',
            data: updatedNote
        });
    } catch (error) {
        return next(new ErrorHandler(error, StatusCodes.INTERNAL_SERVER_ERROR));
    }
}

const addCommentInNote = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { employeeId, comment_name } = req.body;

        if (!employeeId || !comment_name) {
            return res.status(400).json({
                status: 400,
                success: false,
                message: 'Employee ID and comment name containing only characters and numbers are required'
            });
        }

        const updatedNote = await Notes.findByIdAndUpdate(id, {
            $push: {
                comments: {
                    employeeId,
                    comment_name
                }
            }
        }, { new: true });

        await soketGetOneNotes(id)
        if (!updatedNote) {
            return res.status(404).json({
                status: 404,
                success: false,
                message: 'Note not found'
            });
        }
        res.status(200).json({
            status: 200,
            success: true,
            message: 'Comment added successfully',
            data: updatedNote
        });
    } catch (error) {
        return next(new ErrorHandler(error, StatusCodes.INTERNAL_SERVER_ERROR));
    }
}

const deleteCommentFromNote = async (req, res, next) => {
    try {
        const { id, commentId } = req.params;
        const note = await Notes.findById(id);

        if (!note) {
            return res.status(404).json({
                status: 404,
                success: false,
                message: 'Note not found'
            });
        }

        note.comments.pull({ _id: commentId });

        const updatedNote = await note.save();
        await soketGetOneNotes(id)

        res.status(200).json({
            status: 200,
            success: true,
            message: 'Comment deleted successfully',
            data: updatedNote
        });
    } catch (error) {
        return next(new ErrorHandler(error, StatusCodes.INTERNAL_SERVER_ERROR));
    }
}


const changeStatusNote = async (req, res, next) => {
    try {
        const { id } = req.params;
        const note = await Notes.findById(id);

        if (!note) {
            return res.status(404).json({
                status: 404,
                success: false,
                message: 'Note not found'
            });
        }
        const updatedStatus = note.status === 1 ? 0 : 1;
        const updatedNote = await Notes.findByIdAndUpdate(id, { status: updatedStatus }, { new: true });

        res.status(200).json({
            status: 200,
            success: true,
            message: 'Note status updated successfully',
            data: updatedNote
        });
    } catch (error) {
        return next(new ErrorHandler(error, StatusCodes.INTERNAL_SERVER_ERROR));
    }
}

const deleteNote = async (req, res, next) => {
    try {
        const { id } = req.params;
        const deletedNote = await Notes.findByIdAndDelete(id);

        if (!deletedNote) {
            return res.status(404).json({
                status: 404,
                success: false,
                message: 'Note not found'
            });
        }

        res.status(200).json({
            status: 200,
            success: true,
            message: 'Note deleted successfully'
        });
    } catch (error) {
        return next(new ErrorHandler(error, StatusCodes.INTERNAL_SERVER_ERROR));
    }
}

module.exports = {
    addNote,
    getAllNotes,
    getOneNotes,
    editNotes,
    addCommentInNote,
    changeStatusNote,
    deleteNote,
    deleteCommentFromNote
};