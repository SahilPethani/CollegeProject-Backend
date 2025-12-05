const express = require("express");
const {
    authenticateUser,
    authorizePermission
} = require('../middleware/auth');
const {
    addNote,
    getAllNotes,
    getOneNotes,
    editNotes,
    addCommentInNote,
    changeStatusNote,
    deleteNote,
    deleteCommentFromNote
} = require("../controller/notesController");

const router = express.Router();

router.post("/note", authenticateUser, authorizePermission("admin"), addNote);

router.post('/note/comment/:id', addCommentInNote);
router.delete('/note/comment/delete/:id/:commentId', deleteCommentFromNote);

router.get("/note", authenticateUser, getAllNotes);

router.get("/note/:id", authenticateUser, getOneNotes);

router.get('/note/status/:id', authenticateUser, authorizePermission("admin"), changeStatusNote);

router.put("/note/:id", authenticateUser, authorizePermission("admin"), editNotes);

router.delete('/note/:id', authenticateUser, authorizePermission("admin"), deleteNote);

module.exports = router;