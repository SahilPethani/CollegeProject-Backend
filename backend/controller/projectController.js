const ErrorHandler = require("../middleware/errorhander");
const { StatusCodes } = require("http-status-codes");
const Project = require("../models/peojectModel");

const AddProject = async (req, res, next) => {
    try {
        const {
            project_id,
            project_title,
            department,
            project_priority,
            client,
            price,
            project_start_date,
            project_end_date,
            team,
            team_leader,
            work_status,
            descriptions
        } = req.body;

        const newProject = new Project({
            project_id,
            project_title,
            department,
            project_priority,
            client,
            price,
            project_start_date,
            project_end_date,
            team,
            team_leader,
            work_status,
            descriptions
        });

        const savedProject = await newProject.save();

        res.status(StatusCodes.CREATED).json({
            status: StatusCodes.CREATED,
            success: true,
            message: "Project added successfully",
            data: savedProject
        });
    } catch (error) {
        return next(new ErrorHandler(error, StatusCodes.INTERNAL_SERVER_ERROR));
    }
};

const getAllProject = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page_no) || 1;
        const perPage = parseInt(req.query.items_per_page) || 10;

        const { search_text } = req.query;

        const query = search_text ? { $or: [{ project_id: { $regex: search_text, $options: 'i' } }, { project_title: { $regex: search_text, $options: 'i' } }, { department: { $regex: search_text, $options: 'i' } }] } : {};

        const totalProject = await Project.countDocuments(query);
        const totalPages = Math.ceil(totalProject / perPage);

        const projects = await Project.find(query)
            .limit(perPage)
            .skip((page - 1) * perPage)
            .populate('team', 'first_name last_name designation')
            .populate('team_leader', 'first_name last_name designation');

        return res.status(StatusCodes.OK).json({
            status: StatusCodes.OK,
            success: true,
            data: projects,
            pagination: {
                total_items: totalProject,
                total_pages: totalPages,
                current_page_item: projects.length,
                page_no: parseInt(page),
                items_per_page: parseInt(perPage),
            },
        });
    } catch (error) {
        return next(new ErrorHandler(error, StatusCodes.INTERNAL_SERVER_ERROR));
    }
};

const getProjectsByEmployeeId = async (req, res, next) => {
    try {
        const employeeId = req.params.employeeId;
        const page = parseInt(req.query.page_no) || 1;
        const perPage = parseInt(req.query.items_per_page) || 10;
        const { search_text } = req.query;

        const query = {
            $and: [
                { team: employeeId },
                search_text ? {
                    $or: [
                        { project_id: { $regex: search_text, $options: 'i' } },
                        { project_title: { $regex: search_text, $options: 'i' } },
                        { department: { $regex: search_text, $options: 'i' } }
                    ]
                } : {}
            ]
        };

        const totalProjects = await Project.countDocuments(query);
        const totalPages = Math.ceil(totalProjects / perPage);

        const projects = await Project.find(query)
            .limit(perPage)
            .skip((page - 1) * perPage)
            .populate('team', 'first_name last_name designation')
            .populate('team_leader', 'first_name last_name designation');

        res.status(StatusCodes.OK).json({
            status: StatusCodes.OK,
            success: true,
            data: projects,
            pagination: {
                total_items: totalProjects,
                total_pages: totalPages,
                current_page_item: projects.length,
                page_no: parseInt(page),
                items_per_page: parseInt(perPage),
            },
        });
    } catch (error) {
        return next(new ErrorHandler(error, StatusCodes.INTERNAL_SERVER_ERROR));
    }
};

const getOneProject = async (req, res, next) => {
    try {
        const projectId = req.params.id;

        // Find the project by ID
        const project = await Project.findById(projectId).populate('team', 'first_name last_name designation')
            .populate('team_leader', 'first_name last_name designation');

        if (!project) {
            return next(new ErrorHandler("Project not found", StatusCodes.NOT_FOUND));
        }

        res.status(StatusCodes.OK).json({
            status: StatusCodes.OK,
            success: true,
            data: project
        });
    } catch (error) {
        return next(new ErrorHandler(error, StatusCodes.INTERNAL_SERVER_ERROR));
    }
};

const UpdateProject = async (req, res, next) => {
    try {
        const projectId = req.params.id;
        const updates = req.body;
        const updatedProject = await Project.findByIdAndUpdate(projectId, updates, { new: true });

        if (!updatedProject) {
            return next(new ErrorHandler("Project not found", StatusCodes.NOT_FOUND));
        }
        res.status(StatusCodes.OK).json({
            status: StatusCodes.OK,
            success: true,
            message: "Project updated successfully",
            data: updatedProject
        });
    } catch (error) {
        return next(new ErrorHandler(error, StatusCodes.INTERNAL_SERVER_ERROR));
    }
};

const DeleteProject = async (req, res, next) => {
    try {
        const projectId = req.params.id;

        const deletedProject = await Project.findByIdAndDelete(projectId);

        if (!deletedProject) {
            return next(new ErrorHandler("Project not found", StatusCodes.NOT_FOUND));
        }
        res.status(StatusCodes.OK).json({
            status: StatusCodes.OK,
            success: true,
            message: "Project deleted successfully",
        });
    } catch (error) {
        return next(new ErrorHandler(error, StatusCodes.INTERNAL_SERVER_ERROR));
    }
};

module.exports = {
    AddProject,
    DeleteProject,
    UpdateProject,
    getAllProject,
    getOneProject,
    getProjectsByEmployeeId
};
