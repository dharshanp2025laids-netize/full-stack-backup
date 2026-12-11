
const express = require("express");
const router = express.Router();

const {
  createTeam,
  getAllTeams,
  getTeamById,
  updateTeam,
  addTeamMember,
  removeTeamMember,
  deleteTeam,
} = require("../controller/teamcontroller");

const authmiddle = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");

const adminOnly = authorizedrole("Admin");

// CREATE TEAM
router.post("/", authmiddle, adminOnly, createTeam);

// GET ALL TEAMS (ADMIN)
router.get("/", authmiddle, adminOnly, getAllTeams);

// GET SINGLE TEAM (ADMIN)
router.get("/:id", authmiddle, adminOnly, getTeamById);

// UPDATE TEAM
router.put("/:id", authmiddle, adminOnly, updateTeam);

// ADD MEMBER TO TEAM
router.post("/:id/members", authmiddle, adminOnly, addTeamMember);

// REMOVE MEMBER FROM TEAM
router.delete("/:id/members/:userId", authmiddle, adminOnly, removeTeamMember);

// DELETE TEAM
router.delete("/:id", authmiddle, adminOnly, deleteTeam);

module.exports = router;
