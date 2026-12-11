const express = require("express");
const router = express.Router();

const {
  createTask,
  getDashboardStats,
  getAllTasks,
  getMyTasks,
  getTaskById,
  updateTask,
  deleteTask,
  updateTaskStatus,
} = require("../controller/taskcontroller");

const authmiddle = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");

const adminOnly = authorizedrole("Admin");

// Specific routes must come before /:id
router.get("/my-tasks", authmiddle, getMyTasks);
router.get("/stats", authmiddle, adminOnly, getDashboardStats);

router.post("/", authmiddle, adminOnly, createTask);
router.get("/", authmiddle, adminOnly, getAllTasks);
router.get("/:id", authmiddle, getTaskById);
router.put("/:id", authmiddle, adminOnly, updateTask);
router.delete("/:id", authmiddle, adminOnly, deleteTask);
router.patch("/:id/status", authmiddle, updateTaskStatus);

module.exports = router;