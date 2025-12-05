const express = require("express")
const {
    authenticateUser,
    authorizePermission
} = require('../middleware/auth')
const { AddProject, getAllProject, getOneProject, UpdateProject, DeleteProject, getProjectsByEmployeeId } = require("../controller/projectController")

const router = express.Router()

router
    .route("/admin/project/add")
    .post(authenticateUser, authorizePermission("admin"), AddProject)

router
    .route("/admin/project/all")
    .get(authenticateUser, authorizePermission("admin"), getAllProject)

router
    .route("/employee/project/:employeeId")
    .get(authenticateUser, getProjectsByEmployeeId)

router
    .route("/project/one/:id")
    .get(authenticateUser, getOneProject)

router
    .route("/admin/project/update/:id")
    .put(authenticateUser, UpdateProject)

router
    .route("/admin/project/delete/:id")
    .delete(authenticateUser, DeleteProject)

module.exports = router