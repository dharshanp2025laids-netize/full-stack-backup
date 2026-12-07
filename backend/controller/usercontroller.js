const User = require("../models/user")

const getusers = async(req,res) =>{
    try{
        const users = await User.find().select("-password")
        res.status(200).json({
            success:true,
            message:"data fetched",
            data:users
        })
    }
    catch(error){
    res.status(500).json({
        success:false,
        message:"data missing"
    });
}
}

const getuserdata= async(req,res)=>{
    try{
        const userdata = await User.findById(req.user.id)
            .select("-password");

        if(!userdata){
            return res.status(404).json({
                success:false,
                message:"User not found"
            });
        }

        res.status(200).json({
            success:true,
            message:"data fetched successfully",
            data:userdata
        })
    }catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        })
    }
}

const updateuserprofoile = async( req,res,next)=>{
    try{
        const {name,email,age} = req.body;
        const update = {}
            if( name!== undefined) update.name = name;
            if( email!== undefined) update.email = email;
            if( age!== undefined) update.age = age;

            if(Object.keys(update).length === 0){
                return res.status(400).json({
                    success:false,
                    message:"No valid fields provided for update || no new data provided"
                })
            }
        
        const updatedUser = await User.findByIdAndUpdate(
            req.user.id,
            update,
            {new:true, runValidators:true}

       
        ).select("-password");

        if(!updatedUser){
            return res.status(404).json({
                success:false,
                message:"User not found"
            });
        }

        res.status(200).json({
            success:true,
            message:"User profile updated successfully",
            data:updatedUser
        });
    }catch(error){
        next(error)
    }
}
 module.exports = {getusers, getuserdata, updateuserprofoile};





























module.exports = {getusers, getuserdata};