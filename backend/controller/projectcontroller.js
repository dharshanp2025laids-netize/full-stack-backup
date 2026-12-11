
const Project = require("../models/project");
const Team = require("../models/team");
const Task = require("../models/task");

const populateProjectQuery = (query) =>
  query
    .populate({
      path: "team",
      select: "teamName description members",
      populate: { path: "members", select: "name email role" },
    })
    .populate("createdBy", "name email");

// CREATE PROJECT (ONLY ONE PROJECT ALLOWED)
const createProject = async (req, res) => {
  try {
    const existingCount = await Project.countDocuments();
    if (existingCount > 0) {
      return res.status(409).json({
        success: false,
        message: "Only one project can exist in this system. Please edit or delete the existing project.",
      });
    }

    const {
      title,
      name,
      description,
      priority,
      status,
      startDate,
      endDate,
      dueDate,
      team,
      teamId,
    } = req.body;

    const projectTitle = (title || name || "").trim();
    const projectDesc = (description || "").trim();

    if (!projectTitle || !projectDesc) {
      return res.status(400).json({
        success: false,
        message: "Project name and description are required",
      });
    }

    const resolvedEndDate = endDate || dueDate || null;
    if (startDate && resolvedEndDate && new Date(resolvedEndDate) < new Date(startDate)) {
      return res.status(400).json({
        success: false,
        message: "Project end date cannot be earlier than start date",
      });
    }

    const resolvedTeamId = teamId || team || null;
    if (resolvedTeamId) {
      const targetTeam = await Team.findById(resolvedTeamId);
      if (!targetTeam) {
        return res.status(404).json({
          success: false,
          message: "Selected team not found",
        });
      }
    }

    const created = await Project.create({
      title: projectTitle,
      description: projectDesc,
      priority: priority || "Medium",
      status: status || "Not Started",
      startDate: startDate || null,
      endDate: resolvedEndDate,
      dueDate: resolvedEndDate,
      team: resolvedTeamId,
      createdBy: req.user._id,
    });

    const project = await populateProjectQuery(Project.findById(created._id));

    res.status(201).json({
      success: true,
      message: "Project created successfully",
      project,
    });
  } catch (error) {
    res.status(error.name === "ValidationError" ? 400 : 500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL PROJECTS
const getAllProjects = async (req, res) => {
  try {
    const projects = await populateProjectQuery(Project.find()).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET SINGLE PROJECT
const getProjectById = async (req, res) => {
  try {
    const project = await populateProjectQuery(Project.findById(req.params.id));

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ASSIGN PROJECT TO TEAM
const assignProjectToTeam = async (req, res) => {
  try {
    const { teamId } = req.body;
    const { projectId } = req.params;

    if (!teamId) {
      return res.status(400).json({
        success: false,
        message: "Team ID is required",
      });
    }

    const [project, team] = await Promise.all([
      Project.findById(projectId),
      Team.findById(teamId),
    ]);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    // Check if a different project is assigned to this team
    const existingAssignment = await Project.findOne({
      team: teamId,
      _id: { $ne: projectId },
    });

    if (existingAssignment) {
      return res.status(400).json({
        success: false,
        message: "This team already has a project assigned",
      });
    }

    project.team = teamId;
    await project.save();

    const updatedProject = await populateProjectQuery(Project.findById(projectId));

    res.status(200).json({
      success: true,
      message: "Project assigned to team successfully",
      project: updatedProject,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET PROJECT ASSIGNED TO A TEAM
const getTeamProject = async (req, res) => {
  try {
    const { teamId } = req.params;

    const team = await Team.findById(teamId);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    const project = await Project.findOne({
      team: teamId,
    })
      .populate("team", "teamName")
      .populate("createdBy", "name email");

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "No project assigned to this team",
      });
    }

    res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET LOGGED-IN USER'S TEAM PROJECT
const getMyTeamProject = async (req, res) => {
  try {
    const team = await Team.findOne({
      members: req.user._id,
    });

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "You are not assigned to any team",
      });
    }

    const project = await Project.findOne({
      team: team._id,
    }).populate("team", "teamName");

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "No project assigned to your team",
      });
    }

    res.status(200).json({
      success: true,
      team: team.teamName,
      project,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE PROJECT
const updateProject = async (req, res) => {
  try {
    const {
      title,
      name,
      description,
      priority,
      status,
      startDate,
      endDate,
      dueDate,
      team,
    } = req.body;

    const existingProject = await Project.findById(req.params.id);
    if (!existingProject) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    const updateData = {};
    if (title !== undefined || name !== undefined) {
      const nextTitle = (title ?? name).trim();
      if (!nextTitle) {
        return res.status(400).json({
          success: false,
          message: "Project name cannot be empty",
        });
      }
      updateData.title = nextTitle;
    }
    if (description !== undefined) {
      const nextDesc = description.trim();
      if (!nextDesc) {
        return res.status(400).json({
          success: false,
          message: "Project description cannot be empty",
        });
      }
      updateData.description = nextDesc;
    }
    if (priority !== undefined) updateData.priority = priority;
    if (status !== undefined) updateData.status = status;
    if (startDate !== undefined) updateData.startDate = startDate || null;

    const resolvedEndDate = endDate !== undefined ? endDate : dueDate;
    if (resolvedEndDate !== undefined) {
      updateData.endDate = resolvedEndDate || null;
      updateData.dueDate = resolvedEndDate || null;
    }

    const nextStart = updateData.startDate !== undefined ? updateData.startDate : existingProject.startDate;
    const nextEnd = updateData.endDate !== undefined ? updateData.endDate : (existingProject.endDate || existingProject.dueDate);
    if (nextStart && nextEnd && new Date(nextEnd) < new Date(nextStart)) {
      return res.status(400).json({
        success: false,
        message: "Project end date cannot be earlier than start date",
      });
    }

    if (team !== undefined) {
      if (team === null || team === "") {
        updateData.team = null;
      } else {
        const targetTeam = await Team.findById(team);
        if (!targetTeam) {
          return res.status(404).json({
            success: false,
            message: "Selected team not found",
          });
        }
        updateData.team = team;
      }
    }

    const project = await populateProjectQuery(
      Project.findByIdAndUpdate(req.params.id, updateData, {
        new: true,
        runValidators: true,
      })
    );

    res.status(200).json({
      success: true,
      message: "Project updated successfully",
      project,
    });
  } catch (error) {
    res.status(error.name === "ValidationError" ? 400 : 500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE PROJECT
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    await Task.deleteMany({ project: project._id });

    res.status(200).json({
      success: true,
      message: "Project and its associated tasks deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createProject,
  getAllProjects,
  getProjectById,
  assignProjectToTeam,
  getTeamProject,
  getMyTeamProject,
  updateProject,
  deleteProject,
};
