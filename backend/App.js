const express = require('express');
const http = require('http');
const bodyParser = require("body-parser");
const dotenv = require('dotenv');
const cors = require('cors');

const errorMiddleware = require("./errors/error");
dotenv.config({ path: "backend/config/config.env" });

const app = express();
const socketManager = require('./utils/socketManager');
const server = http.createServer(app);
app.use(function(req, res, next) {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
  next();
});

socketManager.initSocket(server);

app.use(cors())
app.use(express.json());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Route imports
const user = require("./routes/userRoute");
const employee = require("./routes/employeeRoute");
const dashbord = require("./routes/dashbordRoute");
const attendance = require("./routes/attendanceRoute");
const holiday = require("./routes/holidayRoute");
const Leave = require("./routes/leavesRoute");
const notification = require("./routes/notificationRoute");
const note = require("./routes/noteRoute");
const project = require("./routes/projectRoute");

app.use("/api/v1", user);
app.use("/api/v1", dashbord);
app.use("/api/v1", employee);
app.use("/api/v1", attendance);
app.use("/api/v1", holiday);
app.use("/api/v1", Leave);
app.use("/api/v1", notification);
app.use("/api/v1", note);
app.use("/api/v1", project);

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/index.html');
});

// Error
app.use(errorMiddleware);

module.exports = { app, server };

