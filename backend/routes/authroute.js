
const express = require("express")
const router = express.Router();

const { registerUser, loginUser } = require("../controller/authcontroller");
const limiter = require("../middleware/ratelimitmiddleware")

router.post("/register", limiter, registerUser);
router.post("/login", limiter, loginUser);

module.exports = router;