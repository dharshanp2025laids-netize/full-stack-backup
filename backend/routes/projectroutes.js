
const express = require("express");
const router = express.Router();

const {
  createProject,
  getAllProjects,
  getProjectById,
  assignProjectToTeam,
  getTeamProject,
  getMyTeamProject,
  updateProject,
  deleteProject,
} = require("../controller/projectcontroller");

const authmiddle = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");

const adminOnly = authorizedrole("Admin");

// CREATE PROJECT
router.post("/", authmiddle, adminOnly, createProject);

// GET ALL PROJECTS (ADMIN)
router.get("/", authmiddle, adminOnly, getAllProjects);

// GET LOGGED-IN USER'S TEAM PROJECT
router.get("/my-team", authmiddle, getMyTeamProject);

// GET PROJECT ASSIGNED TO A TEAM
router.get("/team/:teamId", authmiddle, adminOnly, getTeamProject);

// ASSIGN PROJECT TO TEAM
router.patch(
  "/:projectId/assign",
  authmiddle,
  adminOnly,
  assignProjectToTeam
);

// GET SINGLE PROJECT
router.get("/:id", authmiddle, getProjectById);

// UPDATE PROJECT
router.put("/:id", authmiddle, adminOnly, updateProject);

// DELETE PROJECT
router.delete("/:id", authmiddle, adminOnly, deleteProject);

module.exports = router;
