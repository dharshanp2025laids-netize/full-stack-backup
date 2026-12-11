const Task = require("../models/task");
const User = require("../models/user");
const Project = require("../models/project");
const Team = require("../models/team");

const populateTaskQuery = (query) =>
  query
    .populate("assignedTo", "name email role")
    .populate("createdBy", "name email")
    .populate("project", "title status startDate endDate dueDate");

const getNextTaskId = async () => {
  const tasks = await Task.find({}, "taskId").lean();
  let maxNumber = 0;
  for (const item of tasks) {
    if (item.taskId && item.taskId.includes("-")) {
      const parsed = parseInt(item.taskId.split("-")[1], 10);
      if (!Number.isNaN(parsed) && parsed > maxNumber) {
        maxNumber = parsed;
      }
    }
  }
  return `TASK-${String(maxNumber + 1).padStart(4, "0")}`;
};

// CREATE TASK (ADMIN)
const createTask = async (req, res) => {
  try {
    const {
      title,
      description,
      department,
      assignedTo,
      priority,
      status,
      startDate,
      dueDate,
      project: projectId,
    } = req.body;

    if (!title || !title.trim() || !department || !assignedTo || !dueDate) {
      return res.status(400).json({
        success: false,
        message: "Title, department, assigned employee, and due date are required",
      });
    }

    const resolvedStart = startDate ? new Date(startDate) : new Date();
    const resolvedDue = new Date(dueDate);
    if (resolvedDue < resolvedStart) {
      return res.status(400).json({
        success: false,
        message: "Due date cannot be earlier than start date",
      });
    }

    const project = projectId
      ? await Project.findById(projectId)
      : await Project.findOne();

    if (!project) {
      return res.status(400).json({
        success: false,
        message: "Please create the project before creating tasks",
      });
    }

    const user = await User.findById(assignedTo);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Assigned employee not found",
      });
    }

    const team = await Team.findOne();
    if (team && team.members.length > 0) {
      const isMember = team.members.some((m) => String(m) === String(assignedTo));
      if (!isMember) {
        return res.status(400).json({
          success: false,
          message: "Assigned employee must be a member of the team",
        });
      }
    }

    const taskId = await getNextTaskId();
    const resolvedStatus = status || "Pending";

    const created = await Task.create({
      taskId,
      title: title.trim(),
      description: (description || "").trim(),
      department,
      project: project._id,
      assignedTo,
      priority: priority || "Medium",
      status: resolvedStatus,
      startDate: resolvedStart,
      dueDate: resolvedDue,
      completedAt: resolvedStatus === "Completed" ? new Date() : null,
      createdBy: req.user._id,
    });

    const task = await populateTaskQuery(Task.findById(created._id));

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      task,
    });
  } catch (error) {
    res.status(error.name === "ValidationError" ? 400 : 500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET DASHBOARD STATS - ADMIN
const getDashboardStats = async (req, res) => {
  try {
    const [
      totalProjects,
      totalTeams,
      totalEmployees,
      totalTasks,
      pendingTasks,
      inProgressTasks,
      completedTasks,
      cancelledTasks,
      project,
      team,
    ] = await Promise.all([
      Project.countDocuments(),
      Team.countDocuments(),
      User.countDocuments({ role: { $nin: ["Admin", "admin"] } }),
      Task.countDocuments(),
      Task.countDocuments({ status: "Pending" }),
      Task.countDocuments({ status: "In Progress" }),
      Task.countDocuments({ status: "Completed" }),
      Task.countDocuments({ status: "Cancelled" }),
      Project.findOne().populate("team", "teamName"),
      Team.findOne().populate("members", "name email role"),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalProjects,
        totalTeams,
        totalEmployees,
        teamMembersCount: team?.members?.length || 0,
        totalTasks,
        pendingTasks,
        inProgressTasks,
        completedTasks,
        cancelledTasks,
      },
      project,
      team,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL TASKS - ADMIN
const getAllTasks = async (req, res) => {
  try {
    const tasks = await populateTaskQuery(Task.find()).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      tasks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET LOGGED-IN USER TASKS
const getMyTasks = async (req, res) => {
  try {
    const tasks = await populateTaskQuery(
      Task.find({ assignedTo: req.user._id })
    ).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      tasks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET SINGLE TASK
const getTaskById = async (req, res) => {
  try {
    const task = await populateTaskQuery(Task.findById(req.params.id));

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const isAdmin = (req.user.role || "").toLowerCase() === "admin";
    const isOwner = String(task.assignedTo?._id || task.assignedTo) === String(req.user._id);

    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view this task",
      });
    }

    res.status(200).json({
      success: true,
      task,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE TASK (ADMIN)
const updateTask = async (req, res) => {
  try {
    const existingTask = await Task.findById(req.params.id);
    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "department",
      "assignedTo",
      "priority",
      "status",
      "startDate",
      "dueDate",
      "project",
    ];

    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    if (updateData.assignedTo) {
      const user = await User.findById(updateData.assignedTo);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: "Assigned employee not found",
        });
      }
      const team = await Team.findOne();
      if (team && team.members.length > 0) {
        const isMember = team.members.some((m) => String(m) === String(updateData.assignedTo));
        if (!isMember) {
          return res.status(400).json({
            success: false,
            message: "Assigned employee must be a member of the team",
          });
        }
      }
    }

    const nextStart = updateData.startDate ? new Date(updateData.startDate) : existingTask.startDate;
    const nextDue = updateData.dueDate ? new Date(updateData.dueDate) : existingTask.dueDate;
    if (nextStart && nextDue && nextDue < nextStart) {
      return res.status(400).json({
        success: false,
        message: "Due date cannot be earlier than start date",
      });
    }

    if (updateData.status !== undefined) {
      updateData.completedAt = updateData.status === "Completed" ? new Date() : null;
    }

    const task = await populateTaskQuery(
      Task.findByIdAndUpdate(req.params.id, updateData, {
        new: true,
        runValidators: true,
      })
    );

    res.status(200).json({
      success: true,
      message: "Task updated successfully",
      task,
    });
  } catch (error) {
    res.status(error.name === "ValidationError" ? 400 : 500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE TASK (ADMIN)
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE STATUS
const updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const isAdmin = (req.user.role || "").toLowerCase() === "admin";

    const allowedStatuses = [
      "Pending",
      "In Progress",
      "Completed",
      "Cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task status",
      });
    }

    if (!isAdmin && status === "Cancelled") {
      return res.status(403).json({
        success: false,
        message: "Employees cannot cancel tasks",
      });
    }

    const query = isAdmin
      ? { _id: req.params.id }
      : { _id: req.params.id, assignedTo: req.user._id };

    const task = await Task.findOne(query);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: isAdmin
          ? "Task not found"
          : "Task not found or not assigned to you",
      });
    }

    task.status = status;
    task.completedAt = status === "Completed" ? new Date() : null;

    await task.save();

    const populatedTask = await populateTaskQuery(Task.findById(task._id));

    res.status(200).json({
      success: true,
      message: "Task status updated successfully",
      task: populatedTask,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createTask,
  getDashboardStats,
  getAllTasks,
  getMyTasks,
  getTaskById,
  updateTask,
  deleteTask,
  updateTaskStatus,
};