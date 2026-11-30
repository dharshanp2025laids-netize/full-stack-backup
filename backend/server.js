const express = require("express")
const cors = require("cors")

const connectDB = require("./config/db")
const dotenv = require("dotenv")
dotenv.config()
connectDB()

const userRoutes = require("./routes/userRoute") 
const app = express()
app.use(cors())
app.use(express.json())

app.use("/api/users", userRoutes);


app.listen(5001,()=>{
    console.log("sever is runnig on port 5001")
})