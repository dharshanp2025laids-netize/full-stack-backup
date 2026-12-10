const express = require("express");
const router = express.Router();

const {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
  updateTaskStatus,
} = require("../controller/taskcontroller");

const authmiddle = require("../middleware/authmiddleware");

router.post("/", authmiddle, createTask);

router.get("/", authmiddle, getAllTasks);

router.get("/:id", authmiddle, getTaskById);

router.put("/:id", authmiddle, updateTask);

router.delete("/:id", authmiddle, deleteTask);

router.patch("/:id/status", authmiddle, updateTaskStatus);

module.exports = router;