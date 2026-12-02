const User = require("../models/user")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")

const registerUser = async (req, res) => {
    try {
        const { name, email, password, age } = req.body
        // if(!name || !password || !email ||!age){
        //     return res.status(400).json({
        //         success:false,
        //         message:"all fields are require"
        //     })
        // }

      const extinguser=await User.findOne({email})
        if(extinguser){
            return res.status(409).json({
                success :false,
                message:"email already exist",
                data: email
            })
        }

        const hasedpassword = await bcrypt.hash(password, 10);
        const user = new User({
            name,
            email,
            password: hasedpassword,
            age
        })

        await user.save()
        res.status(200).json({
            success: true,
            message: "data stored successfully",
            data: user
        })

    } catch (error) {
         if (error.message === "validation Error"){
            return res.status(400).json({
                success: false,
                message: error.message
            })
        }
        if (error.code === 11000){
            return res.status(409).json({
            success: false,
            message: "Email not valid"
    })
}
        res.status(500).json({
            success: false,
            message: "Registration failed",
            data: error.message
        })
    }
}

   const loginUser =async(req,res)=>{
    try{
        const {email,password}=req.body;
        const user = await User.findOne({email})
        if(!user){
            return res.status(400).json({
                success:false,
                message:"User not found"
            })
        }

        const validpassword = await bcrypt.compare(
             password,user.password
)
        
        
        if(!validpassword){
            return res.status(400).json({
                success:false,
                message: "Password not matched"
            })
        }

        const token = jwt.sign({
            id: user._id,
            role: "user"
    },
        process.env.JWT_SECRET,{
        expiresIn: "1d"
        }
        )
        console.log(token)
        return res.status(200).json({
            success:true,
            message:"Login Successfully",
            token:token,
            user :{
            name:user.name,
            email:user.email,
            id:user._id,
            password:user.password,
            age:user.age
            }
        })
    }
    catch(error) {
        return res.status(500).json({
        success: false,
        message: "Login failed"
    });
}}

    const getUsers = async (req,res) =>{
        try{
            const users = await User.find().select("-password")
            res.status(200).json({
                success: true,
                message: "datafetched",
                data: users
            })
        }catch (error){
            res.status(500).json({
                success: false,
                message: error.message
            })
        }
    }



module.exports = {registerUser, loginUser, getUsers}