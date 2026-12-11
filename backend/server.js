
const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const dotenv = require("dotenv");
dotenv.config();

const authRoutes = require("./routes/authroute");
const userRoutes = require("./routes/userRoute");
const taskRoutes = require("./routes/taskroutes");
const teamRoute = require("./routes/teamroutes");
const projectRoute = require("./routes/projectroutes");


const errormiddleware = require("./middleware/errorhandlingmiddleware");

const app = express();

const allowedorigins = [
   "http://localhost:5173",
   "https://full-stack-backup.vercel.app"
];

const corsOptions = {
    origin: function (origin, callback) {
        if (!origin || allowedorigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error("Not allowed by CORS"));
        }
    },
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"]
};

app.use(cors(corsOptions));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/tasks", taskRoutes);

app.use("/api/teams", teamRoute);
app.use("/api/projects", projectRoute);

app.use(errormiddleware);

connectDB()
    .then(() => {
        app.listen(5001, () => {
            console.log("Server is running on port 5001");
        });
    })
    .catch((error) => {
        console.log("Database connection failed:", error.message);
    });
