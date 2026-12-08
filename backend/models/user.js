const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name:{
        type: String,
        required: true,
        minlength: [3, "Name should be minimum 3 characters"]
    },

    email:{
        type: String,
        required: true,
        lowercase: true,
        trim: true
    },

    password:{
        type: String,
        required:true,
        minlength: 8
    },
    
    age:{
        type: Number,
        min: 8,
        required: true
    },

    role:{
        type: String,
        default: "user"
    },

    profilePhotokey:{
        type: String,
        default: null
    },
})

module.exports=mongoose.model("User",userSchema); 