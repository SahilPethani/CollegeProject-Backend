const Employee = require("../models/employeeModel");
const { StatusCodes } = require("http-status-codes");
const ErrorHandler = require("../middleware/errorhander");
const User = require("../models/userModel");
const FileUplaodToFirebase = require("../middleware/multerConfig");
const { generateUniqueUserId } = require("../utils/helper");

const addEmployee = async (req, res, next) => {
    try {
        const {
            first_name,
            last_name,
            gender,
            mobile,
            password,
            designation,
            address,
            email,
            date_of_birth,
            education,
            join_date,
            status,
            create_user
        } = req.body;

        if (!first_name || !last_name) {
            return next(new ErrorHandler("First name and last name are required", StatusCodes.BAD_REQUEST));
        }

        const avatar = "https://www.t3bucket.com/f/0-IMG-20250319-WA0053.jpg";

        // if (!avatar) {
        //     return next(new ErrorHandler("Avatar image is required", StatusCodes.BAD_REQUEST));
        // }

        // const certificateDownloadURL = await FileUplaodToFirebase.uploadCertifiesToFierbase(avatar);

        const userId = generateUniqueUserId(first_name, last_name, date_of_birth);

        const employee = new Employee({
            first_name,
            last_name,
            gender,
            mobile,
            password,
            designation,
            address,
            email,
            date_of_birth,
            education,
            join_date,
            status,
            create_user,
            avatar,
            user_id: userId,
        });
        
        const savedEmployee = await employee.save();
        
        if (savedEmployee) {
            if (Number(create_user) === 1) {
                const user = new User({
                    user_id: userId,
                    avatar: avatar,
                    password: savedEmployee.password,
                    username: first_name + "" + last_name,
                    role: 'employee',
                });

                await user.save();
            }

            return res.status(StatusCodes.CREATED).json({
                status: StatusCodes.CREATED,
                success: true,
                message: `Employee created successfully`,
                data:savedEmployee,
            });
        } else {
            return next(new ErrorHandler("Employee creation failed", StatusCodes.INTERNAL_SERVER_ERROR));
        }
    } catch (error) {
        return next(new ErrorHandler(error, StatusCodes.INTERNAL_SERVER_ERROR));
    }
};

const getAllEmployees = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page_no) || 1;
        const perPage = parseInt(req.query.items_per_page) || 10;

        const { search_text } = req.query;

        const query = search_text ? { $or: [{ first_name: { $regex: search_text, $options: 'i' } }, { last_name: { $regex: search_text, $options: 'i' } }] } : {};

        const skip = (page - 1) * perPage;
        const employees = await Employee.find(query)
            .skip(skip)
            .limit(perPage);
        const totalEmployees = await Employee.countDocuments(query);
        const allEmployees = await Employee.countDocuments()
        const totalPages = Math.ceil(totalEmployees / perPage);

        return res.status(StatusCodes.OK).json({
            status: StatusCodes.OK,
            success: true,
            data: employees,
            pagination: {
                total_items: allEmployees,
                total_pages: totalPages,
                current_page_item: employees.length,
                page_no: parseInt(page),
                items_per_page: parseInt(perPage),
            },
        });
    } catch (error) {
        return next(new ErrorHandler(error, StatusCodes.INTERNAL_SERVER_ERROR));
    }
};

const getEmployeeById = async (req, res, next) => {
    try {
        const employeeId = req.params.id;

        const employee = await Employee.findById(employeeId);

        if (!employee) {
            return next(new ErrorHandler(`Employee not found with id ${employeeId}`, StatusCodes.NOT_FOUND));
        }

        return res.status(StatusCodes.OK).json({
            status: StatusCodes.OK,
            success: true,
            data: employee,
        });
    } catch (error) {
        return next(new ErrorHandler(error, StatusCodes.INTERNAL_SERVER_ERROR));
    }
};

const updateEmployee = async (req, res, next) => {
    try {
        const employeeId = req.params.id;

        const {
            first_name,
            last_name,
            address,
            city,
            email,
            country,
            date_of_birth,
            designation,
            join_date,
            education,
            gender,
            mobile,
            status,
            salary
        } = req.body;

        const newAvatar = "https://www.t3bucket.com/f/0-IMG-20250319-WA0053.jpg";

        const updatedEmployeeData = {
            first_name,
            last_name,
            address,
            city,
            email,
            country,
            date_of_birth,
            designation,
            join_date,
            education,
            gender,
            mobile,
            status,
            salary,
            avatar: newAvatar,
        };

        // if (newAvatar) {
        //     const existingEmployee = await Employee.findById(employeeId);

        //     if (existingEmployee.avatar) {
        //         await FileUplaodToFirebase.deleteFileFromFirebase(existingEmployee.avatar);
        //     }

        //     const newAvatarURL = await FileUplaodToFirebase.uploadCertifiesToFierbase(newAvatar);
        //     updatedEmployeeData.avatar = newAvatarURL;
        // }

        const updatedEmployee = await Employee.findByIdAndUpdate(
            employeeId,
            { $set: updatedEmployeeData },
            { new: true }
        );

        if (!updatedEmployee) {
            return next(new ErrorHandler(`Employee not found with id ${employeeId}`, StatusCodes.NOT_FOUND));
        }

        return res.status(StatusCodes.OK).json({
            status: StatusCodes.OK,
            success: true,
            message: `Employee updated successfully`,
            data: updatedEmployee,
        });
    } catch (error) {
        return next(new ErrorHandler(error, StatusCodes.INTERNAL_SERVER_ERROR));
    }
};

const deleteEmployee = async (req, res, next) => {
    try {
        const employeeId = req.params.id;

        const existingEmployee = await Employee.findById(employeeId);

        if (!existingEmployee) {
            return next(new ErrorHandler(`Employee not found with id ${employeeId}`, StatusCodes.NOT_FOUND));
        }

        let deletedUser;
        const userToDelete = await User.findOne({ user_id: existingEmployee.user_id });

        if (userToDelete) {
            deletedUser = await User.findOneAndDelete({ user_id: existingEmployee.user_id });
        }

        // if (existingEmployee.avatar) {
        //     await FileUplaodToFirebase.deleteFileFromFirebase(existingEmployee.avatar);
        // }

        const deletedEmployee = await Employee.findByIdAndDelete(employeeId);

        return res.status(StatusCodes.OK).json({
            status: StatusCodes.OK,
            success: true,
            message: `Employee and associated user deleted successfully`,
            data: {
                deletedEmployee,
                deletedUser,
            },
        });
    } catch (error) {
        return next(new ErrorHandler(error, StatusCodes.INTERNAL_SERVER_ERROR));
    }
};

const calculateMonthlySalary = async (req, res, next) => {
    try {
        const { employeeId, month, year } = req.body;

        const employee = await Employee.findById(employeeId);
        // const daysInMonth = 27;
        const daysInMonth = new Date(year, month, 0).getDate();

        let presentDays = 0;
        let absentDays = 0;

        for (let day = 1; day <= daysInMonth; day++) {
            const currentDate = new Date(year, month - 1, day);
            const attendanceRecord = employee.attendances.find(attendance => {
                const attendanceDate = new Date(attendance.date);
                return attendanceDate.getDate() === currentDate.getDate() &&
                    attendanceDate.getMonth() === currentDate.getMonth() &&
                    attendanceDate.getFullYear() === currentDate.getFullYear();
            });

            if (attendanceRecord) {
                if (attendanceRecord.present === 1) {
                    presentDays++;
                } else {
                    absentDays++;
                }
            } else {
                absentDays++;
            }
        }

        const dailySalary = employee.salary / (daysInMonth - 4);
        const monthlySalary = dailySalary * presentDays;

        res.status(StatusCodes.OK).json({
            status: StatusCodes.OK,
            success: true,
            message: 'Monthly salary calculated successfully',
            data: {
                note: 'Count Only 27 Day',
                employee: {
                    _id: employee._id,
                    first_name: employee.first_name,
                    last_name: employee.last_name,
                    mobile: employee.mobile,
                    designation: employee.designation,
                    salary: employee.salary
                },
                month: month,
                year: year,
                monthly_salary: monthlySalary.toFixed(2),
                present_days: presentDays,
                absent_days: absentDays - 4
            }
        });

    } catch (error) {
        return next(new ErrorHandler(error, StatusCodes.INTERNAL_SERVER_ERROR));
    }
};

module.exports = {
    addEmployee,
    getAllEmployees,
    getEmployeeById,
    updateEmployee,
    deleteEmployee,
    calculateMonthlySalary
};