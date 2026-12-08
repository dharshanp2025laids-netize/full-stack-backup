
const express = require("express");
const router = express.Router();

const { getusers, getuserdata, updateuserprofile } = require("../controller/usercontroller");

const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");


router.get(
    "/getusers",
    authmiddleware,
    authorizedrole("admin"),
    getusers
);


router.get(
    "/getuserbyid",
    authmiddleware,
    getuserdata
);

router.patch(
    "/updateuser",
    authmiddleware,
    updateuserprofile
);

module.exports = router;
