const mongoose = require("mongoose")

const connectDB = async () => {
    await mongoose.connect(process.env.MONGODB);
    console.log("mongoDb connected")
}

module.exports = connectDB;