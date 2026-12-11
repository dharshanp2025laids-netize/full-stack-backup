const jwt = require("jsonwebtoken")
const User = require("../models/user")

const authmiddleware = async (req, res, next) => {
    try{
        const authheader = req.headers.authorization;

        if(!authheader || !authheader.startsWith("Bearer ")){
            return res.status(401).json({
                success: false,
                message: "Authentication required. Provide a Bearer token."
            });
        }

        const token = authheader.slice("Bearer ".length).trim();
        if(!token){
            return res.status(401).json({
                success: false,
                message: "Authentication required. Provide a Bearer token."
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select("_id name email role");

        if(!user){
            return res.status(401).json({
                success: false,
                message: "Authenticated user account not found."
            });
        }

        req.user = {
            id: user._id,
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role
        };

        next();

    }catch(error){
        if(
            error.name === "TokenExpiredError" ||
            error.name === "JsonWebTokenError" ||
            error.name === "NotBeforeError"
        ){
            return res.status(401).json({
                success: false,
                message: "Invalid or expired token."
            })
        }
        return res.status(500).json({
            success: false,
            message: "Authentication failed"
        })
    }

}

module.exports = authmiddleware