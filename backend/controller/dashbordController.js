const { StatusCodes } = require("http-status-codes");
const ErrorHandler = require("../middleware/errorhander");
const Employee = require("../models/employeeModel");
const Attendance = require("../models/attendanceModel");
const Leave = require("../models/leavesModel");
const { formatTotalWorkingHours } = require("../utils/helper");
const Holiday = require("../models/holidayModel");

const getAdminDashbord = async (req, res, next) => {
    try {
        const currentDateIST = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
        const currentDate = new Date(currentDateIST).setHours(0, 0, 0, 0);

        const totalEmployees = await Employee.countDocuments();
        const createUser_employee = await Employee.countDocuments({ create_user: 1 });
        const createEmployee = await Employee.countDocuments({ create_user: 0 });
        const active = await Employee.countDocuments({ status: 1 });
        const inActive = await Employee.countDocuments({ status: 0 });

        const employees = await Employee.find();
        const leaveCounts = await Leave.countDocuments();
        const todayAttendance = [];

        for (const employee of employees) {
            const employeeAttendance = {
                _id: employee._id,
                present: false,
            };

            const todayAttendanceRecord = await Attendance.findOne({
                date: currentDate,
                "attendanceDetails.employeeId": employee._id,
            });

            if (todayAttendanceRecord) {
                const employeeDetails = todayAttendanceRecord.attendanceDetails.find(
                    (detail) => detail.employeeId.equals(employee._id)
                );
                if (employeeDetails.punches.length > 0) {
                    employeeAttendance.present = true;
                }
            }

            todayAttendance.push(employeeAttendance);
        }

        const presentCount = todayAttendance.filter((employee) => employee.present).length;
        const absentCount = todayAttendance.filter((employee) => !employee.present).length;

        return res.status(StatusCodes.OK).json({
            status: StatusCodes.OK,
            success: true,
            data: {
                totalEmployees,
                createEmployee,
                createUser_employee,
                active,
                inActive,
                presentCount,
                absentCount,
                leaveCounts
            },
        });
    } catch (error) {
        return next(new ErrorHandler(error, StatusCodes.INTERNAL_SERVER_ERROR));
    }
};

const getEmployeeDashbord = async (req, res, next) => {
    try {
        const employeeId = req.params.id;

        let employee = await Employee.findById(employeeId);
        if (!employee) {
            return next(new ErrorHandler(`Employee not found with id ${employeeId}`, StatusCodes.NOT_FOUND));
        }

        const query = {
            $and: [
                { status: 1 }
            ],
        };

        const holidays = await Holiday.find(query)

        let totalAbsentDays = 0;
        let totalPresentDays = 0;
        let totalofHours = 0;

        employee.attendances.forEach(attendanceRecord => {
            const punches = attendanceRecord.punches;
            const attendanceDetail = {
                present: "",
                type: ""
            };
            if (punches.length > 0) {
                const firstPunch = new Date(punches[0]?.punch_time);
                const punchs = punches?.filter((punch) => punch?.type === "punchIn" || punch?.type === "punchOut");
                const lastPunch = punchs[punchs?.length - 1]
                if (lastPunch.type === "punchOut") {
                    const totalHours = (new Date(lastPunch?.punch_time) - firstPunch) / (1000 * 60 * 60);
                    if (totalHours < 5) {
                        totalofHours += totalHours;
                    } else {
                        totalofHours += totalHours - 1;
                    }
                }
                if (attendanceRecord.type_attendance === 'present') {
                    attendanceDetail.present = true;
                    attendanceDetail.type = "present"
                } else if (attendanceRecord.type_attendance === 'absent') {
                    attendanceDetail.present = false;
                    attendanceDetail.type = "absent"
                } else if (attendanceRecord.type_attendance === 'holiday') {
                    attendanceDetail.present = false;
                    attendanceDetail.type = "holiday"
                }
            }
            if (!attendanceDetail.present) {
                totalAbsentDays++;
            } else {
                totalPresentDays++;
            }
        });

        return res.status(StatusCodes.OK).json({
            status: StatusCodes.OK,
            success: true,
            message: `Attendance details retrieved successfully`,
            data: {
                totalAbsentDays,
                totalPresentDays,
                totalHolidayDays: holidays.length,
                totalHours: formatTotalWorkingHours(totalofHours),
            },
        });

    } catch (error) {
        return next(new ErrorHandler(error, StatusCodes.INTERNAL_SERVER_ERROR));
    }
}

module.exports = {
    getAdminDashbord,
    getEmployeeDashbord
};