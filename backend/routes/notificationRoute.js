const express = require("express")
const {
    sendNotificationPunchIn,
} = require("../controller/notificationController")

const {
    authenticateUser,
    authorizePermission
} = require('../middleware/auth')

const router = express.Router()

router
    .route("/send-notification")
    .post(sendNotificationPunchIn)

module.exports = router