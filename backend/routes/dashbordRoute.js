const express = require("express");
const {
    authenticateUser,
    authorizePermission
} = require('../middleware/auth');
const { getAdminDashbord, getEmployeeDashbord } = require("../controller/dashbordController");

const router = express.Router();

router
    .route("/admin/dashbord")
    .get(authenticateUser, authorizePermission("admin"), getAdminDashbord);

router
    .route("/employee/dashbord/:id")
    .get(authenticateUser, authorizePermission("employee"), getEmployeeDashbord);

module.exports = router;
