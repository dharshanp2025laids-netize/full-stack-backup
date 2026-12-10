
const express = require("express");
const router = express.Router();

const {
    createProject,
    getAllProjects
} = require("../controller/projectcontroller");

const authmiddleware = require("../middleware/authmiddleware");

router.post("/", authmiddleware, createProject);

router.get("/", authmiddleware, getAllProjects);

module.exports = router;
