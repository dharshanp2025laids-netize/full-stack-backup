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

module.exports = { registerUser }