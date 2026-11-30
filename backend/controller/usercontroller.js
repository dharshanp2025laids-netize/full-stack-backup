const User = require("../models/user")

const registerUser = async (req, res) => {
    try {
        const { name, email, password, age } = req.body

        const user = new User({
            name,
            email,
            password,
            age
        })

        await user.save()
        res.status(200).json({
            success: true,
            message: "data stored successfully",
            data: user
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Registration failed",
            data: error
        })
    }
}

const loginuser = async(req,res) => {
    const {email, password} = req.body

    const user = await user.findOne({email})
    if(!user){
        returnres.status(400).json({
            success : false,
            message : "no uservid found"
        })
    }
    if(user.password !== password){
        return res.status(400).json({
            success: false,
            message: "password was wrong"
        })
    }
    
}



module.exports = { registerUser }