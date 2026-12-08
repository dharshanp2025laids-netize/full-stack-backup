const User = require("../models/user")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")

const registerUser = async(req, res) =>{
    try{
        const { name, email, password, age} = req.body

        //if( !name || !age || !email || !password){
            //return res.status(400).json({
               // success:false,
                //message:"feilds are missing",
                
           // })
       // }
        const existinguser = await User.findOne({email})
        if(existinguser){
            return res.status(409).json({
                success:false,
                message:"user already exists",
                data: email
                
            })
        }

        const hasedpassword=await bcrypt.hash(password,10)

        const data = new User({
            name,
            email,
            password:hasedpassword ,
            age
        })

        await data.save()
        res.status(200).json({
            success: true,
            message: "Data stored successfully",
            data: {
                id: data._id,
                name: data.name,
                email: data.email,
                age: data.age
            }
        })

    }catch(error){
        if(error.message === "ValidationError"){
            res.status(400).json({
                success:false,
                message:error.message
            })
        }
        if(error.code===11000){
            res.status(409).json({
                success:false,
                message:"email already exists"
            })
        }
        res.status(500).json({
            success: false,
            message: "Registraiton failed",
            data: error
        })
    }
}
const loginUser = async(req,res) =>{
    try{
        const{email,password} = req.body;
        const user = await User.findOne({email})
        if(!user){
            return res.status(400).json({
                success: false,
                message: "no user id found"
            })
        }
         const hasedpassword = await bcrypt.compare(password,user.password)
        if(!hasedpassword){
            return res.status(400).json({
                sucess: false,
                message:"password is incorrect"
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
            name: user.name,
            email: user.email,
            age: user.age
        }
        })
    } catch(error){
        next(error)
        
    }

}

module.exports = {registerUser, loginUser}