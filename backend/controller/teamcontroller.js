
const Team = require("../models/team");
const Project = require("../models/project");
const User = require("../models/user");

const validateAndDedupeMembers = async (members = []) => {
  if (!Array.isArray(members)) {
    throw Object.assign(new Error("Members must be an array of user IDs"), { statusCode: 400 });
  }
  const uniqueIds = [...new Set(members.map((m) => String(typeof m === "object" && m !== null ? m._id : m)).filter(Boolean))];
  if (uniqueIds.length > 0) {
    const foundUsers = await User.find({ _id: { $in: uniqueIds } }).select("_id");
    if (foundUsers.length !== uniqueIds.length) {
      throw Object.assign(new Error("One or more selected employees were not found"), { statusCode: 400 });
    }
  }
  return uniqueIds;
};

// CREATE TEAM (ONLY ONE TEAM ALLOWED)
const createTeam = async (req, res) => {
  try {
    const existingCount = await Team.countDocuments();
    if (existingCount > 0) {
      return res.status(409).json({
        success: false,
        message: "Only one team can exist in this system. Please edit the existing team.",
      });
    }

    const { teamName, description, members } = req.body;

    if (!teamName || !teamName.trim()) {
      return res.status(400).json({
        success: false,
        message: "Team name is required",
      });
    }

    const uniqueMembers = await validateAndDedupeMembers(members || []);

    const created = await Team.create({
      teamName: teamName.trim(),
      description: (description || "").trim(),
      members: uniqueMembers,
      createdBy: req.user._id,
    });

    const team = await Team.findById(created._id)
      .populate("members", "name email role")
      .populate("createdBy", "name email");

    res.status(201).json({
      success: true,
      message: "Team created successfully",
      team,
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL TEAMS
const getAllTeams = async (req, res) => {
  try {
    const teams = await Team.find()
      .populate("members", "name email role")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    const teamsWithProjects = await Promise.all(
      teams.map(async (team) => {
        const project = await Project.findOne({
          team: team._id,
        }).select("title status startDate endDate dueDate priority");

        return {
          ...team.toObject(),
          assignedProject: project,
        };
      })
    );

    res.status(200).json({
      success: true,
      count: teams.length,
      teams: teamsWithProjects,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET SINGLE TEAM
const getTeamById = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate("members", "name email role")
      .populate("createdBy", "name email");

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    const project = await Project.findOne({
      team: team._id,
    }).select("title status startDate endDate dueDate priority");

    res.status(200).json({
      success: true,
      team,
      assignedProject: project,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE TEAM
const updateTeam = async (req, res) => {
  try {
    const { teamName, description, members } = req.body;

    const team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    if (teamName !== undefined) {
      if (!teamName.trim()) {
        return res.status(400).json({
          success: false,
          message: "Team name cannot be empty",
        });
      }
      team.teamName = teamName.trim();
    }
    if (description !== undefined) team.description = description.trim();
    if (members !== undefined) {
      team.members = await validateAndDedupeMembers(members);
    }

    await team.save();

    const updatedTeam = await Team.findById(team._id)
      .populate("members", "name email role")
      .populate("createdBy", "name email");

    const assignedProject = await Project.findOne({ team: team._id }).select(
      "title status startDate endDate dueDate priority"
    );

    res.status(200).json({
      success: true,
      message: "Team updated successfully",
      team: {
        ...updatedTeam.toObject(),
        assignedProject,
      },
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message,
    });
  }
};

// ADD MEMBER TO TEAM (PREVENTS DUPLICATES)
const addTeamMember = async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "Employee user ID is required",
      });
    }

    const [team, user] = await Promise.all([
      Team.findById(req.params.id),
      User.findById(userId).select("_id name email role"),
    ]);

    if (!team) {
      return res.status(404).json({ success: false, message: "Team not found" });
    }
    if (!user) {
      return res.status(404).json({ success: false, message: "Employee not found" });
    }

    const alreadyMember = team.members.some((m) => String(m) === String(userId));
    if (alreadyMember) {
      return res.status(409).json({
        success: false,
        message: "Employee is already a member of this team",
      });
    }

    team.members.push(userId);
    await team.save();

    const updatedTeam = await Team.findById(team._id)
      .populate("members", "name email role")
      .populate("createdBy", "name email");

    res.status(200).json({
      success: true,
      message: `${user.name} added to team successfully`,
      team: updatedTeam,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// REMOVE MEMBER FROM TEAM
const removeTeamMember = async (req, res) => {
  try {
    const { id, userId } = req.params;
    const team = await Team.findById(id);

    if (!team) {
      return res.status(404).json({ success: false, message: "Team not found" });
    }

    const prevCount = team.members.length;
    team.members = team.members.filter((m) => String(m) !== String(userId));

    if (team.members.length === prevCount) {
      return res.status(404).json({
        success: false,
        message: "Employee is not a member of this team",
      });
    }

    await team.save();

    const updatedTeam = await Team.findById(team._id)
      .populate("members", "name email role")
      .populate("createdBy", "name email");

    res.status(200).json({
      success: true,
      message: "Member removed from team successfully",
      team: updatedTeam,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE TEAM
const deleteTeam = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    const assignedProject = await Project.findOne({
      team: team._id,
    });

    if (assignedProject) {
      return res.status(400).json({
        success: false,
        message: "Remove the project assignment before deleting this team",
      });
    }

    await Team.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Team deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createTeam,
  getAllTeams,
  getTeamById,
  updateTeam,
  addTeamMember,
  removeTeamMember,
  deleteTeam,
};
