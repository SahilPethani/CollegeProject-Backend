const Notes = require('../models/noteModel');
const socketManager = require('../utils/socketManager');

const soketGetOneNotes = async (id) => {
    try {

        const note = await Notes.findById(id).populate('comments.employeeId', 'first_name last_name avatar');

        if (!note) {
            return res.status(404).json({
                status: 404,
                success: false,
                message: 'Note not found'
            });
        }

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

        const data = {
            _id: note._id,
            title: note.title,
            note_detail: note.note_detail,
            show_dash: note.show_dash,
            comments: formattedComments,
            date: note.date,
            status: note.status
        }

        socketManager.getIo().emit('soketGetOneNotes', { data: data });
    } catch (error) {
        return error
    }
}

module.exports = {
    soketGetOneNotes
};