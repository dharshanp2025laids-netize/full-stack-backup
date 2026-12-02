
const express = require("express")
const router = express.Router();

const {registerUser, loginUser, getUsers}=require("../controller/usercontroller")
const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");

router.post("/register",registerUser)
router.post("/login",loginUser)
router.get("/getUsers",
    authmiddleware,
    authorizedrole("admin"),
    getUsers
)
module.exports = router; 