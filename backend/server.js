const express = require("express")
const cors = require("cors")
const errormiddleware = require("./middleware/errorhandling")

const connectDB = require("./config/db")
const dotenv = require("dotenv")
dotenv.config()
connectDB()

const userRoutes = require("./routes/userRoute");
const authRoutes = require("./routes/authRoute");
const limiter = require("./middleware/ratelimitmiddleware");

const app = express()


const allowedOrigins = [
    "http://localhost:5173"
]

const corsOptions = {
    origin: function(origin, callback){
        if(!origin){
            return callback(null, true)
        }
        if(allowedOrigins.includes(origin)){
            callback(null, true);
        }else{
            callback(new Error("Not allowed by CORS"))
        }
        },
        methods:["GET", "POST", "PUT", "DELETE", "PATCH"],
        allowedHeader:["content-type", "Authorization"]
    }
app.use(cors(corsOptions))
app.use(express.json())
app.use(limiter)
app.use("/api/users", limiter, userRoutes);
app.use("/api/auth", limiter, authRoutes);
app.use(errormiddleware)
app.listen(5001,()=>{
    console.log("Server is running on port 5001")
})
