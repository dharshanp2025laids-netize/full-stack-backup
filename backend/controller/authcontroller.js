const User = require("../models/user")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")

const registerUser = async(req, res) =>{
    try{
        const { name, email, password, age } = req.body

        if (!name || !email || !password || !age) {
            return res.status(400).json({
                success: false,
                message: "All fields (name, email, password, age) are required"
            })
        }

        const normalizedEmail = email.trim().toLowerCase()
        const existinguser = await User.findOne({ email: normalizedEmail })
        if(existinguser){
            return res.status(409).json({
                success:false,
                message:"user already exists",
                data: normalizedEmail
            })
        }

        const hasedpassword=await bcrypt.hash(password,10)

        const data = new User({
            name: name.trim(),
            email: normalizedEmail,
            password:hasedpassword ,
            age
        })

        await data.save()
        res.status(201).json({
            success: true,
            message: "Data stored successfully",
            data: {
                id: data._id,
                name: data.name,
                email: data.email,
                age: data.age,
                role: data.role
            }
        })

    }catch(error){
        if(error.name === "ValidationError"){
            return res.status(400).json({
                success:false,
                message:error.message
            })
        }
        if(error.code===11000){
            return res.status(409).json({
                success:false,
                message:"email already exists"
            })
        }
        return res.status(500).json({
            success: false,
            message: "Registration failed",
            data: error.message
        })
    }
}
const loginUser = async(req,res,next) =>{
    try{
        const{email,password} = req.body;
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            })
        }
        const user = await User.findOne({email: email.trim().toLowerCase()})
        if(!user){
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            })
        }
         const hasedpassword = await bcrypt.compare(password,user.password)
        if(!hasedpassword){
            return res.status(401).json({
                success: false,
                message:"Invalid email or password"
            })
        }
         const token = jwt.sign({
            id:user._id,
            role:user.role
        },
        process.env.JWT_SECRET,{
            expiresIn:"1d"
        }
    )
        res.status(200).json({
                success: true,
        message: "login success",
        token:  token,
        user: {
            id: user._id,
            _id: user._id,
            name: user.name,
            email: user.email,
            age: user.age,
            role: user.role
        }
        })
    } catch(error){
        next(error)
    }

}

module.exports = {registerUser, loginUser}