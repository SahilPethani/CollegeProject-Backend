const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const validator = require("validator");

const PunchSchema = new mongoose.Schema({
  type: { type: String, enum: ["punchIn", "punchOut", "breakIn", "breakOut"] },
  punch_time: { type: Date },
  note: { type: String },
});

const AttendanceSchema = new mongoose.Schema({
  date: { type: Date, default: Date.now },
  present: { type: Number, enum: [0, 1], required: true },
  type_attendance: {
    type: String,
    enum: ["present", "absent", "weekend", "holiday", "leave"],
    required: true,
  },
  type_leave: { type: String },
  punches: [PunchSchema],
});

const userSchema = new mongoose.Schema({
  user_id: { type: String, unique: true, required: true },
  first_name: {
    type: String,
    required: [true, "Please Enter Name"],
  },
  last_name: {
    type: String,
    required: [true, "Please enter last name"],
  },
  gender: {
    type: Number,
    required: true,
    enum: [0, 1],
    default: 0,
  },
  mobile: {
    type: String,
  },
  password: {
    type: String,
    required: [true, "Please Enter Password"],
    minLength: [5, "Name should have more than 5 characters"],
    select: false,
  },
  designation: {
    type: String,
    required: true,
  },
  address: {
    type: String,
  },
  email: {
    type: String,
    validate: [validator.isEmail, "Please Enter Email"],
  },
  date_of_birth: {
    type: String,
    required: [true, "Please enter your date of birth"],
  },
  education: {
    type: String,
    required: [true, "Please enter your education"],
  },
  join_date: {
    type: String,
    required: [true, "Please enter your join date"],
  },
  avatar: {
    type: String,
  },
  create_user: {
    type: Number,
    required: true,
    enum: [0, 1],
    default: 0,
  },
  salary: {
    type: Number,
    default: 0,
  },
  status: {
    type: Number,
    required: true,
    enum: [0, 1],
    default: 0,
  },
  fcmToken: String,
  attendances: [AttendanceSchema],
  leaves: [{ type: mongoose.Schema.Types.ObjectId, ref: "Leaves" }],
});

module.exports = mongoose.model("Employee", userSchema);
