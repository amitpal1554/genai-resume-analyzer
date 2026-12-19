const express=require("express");
const cookieParser=require("cookie-parser");
const cors=require("cors");



const app=express();

// app.use(cors({
//     origin:"http://localhost:5173",
//     credentials:true
// }))
if (!process.env.VERCEL) app.use(cors({
    origin: [
        "http://localhost:5173",
        "https://genai-resume-analyzer-1-x5nl.onrender.com",
        process.env.FRONTEND_ORIGIN
    ].filter(Boolean),
    credentials: true
}));


app.use(express.json())

app.use(cookieParser())

// requiew all the routes here
const authRouter=require("./routes/auth.routes");
const interviewRouter=require("./routes/interview.routes")

// using all the routes
app.use("/api/auth",authRouter)
app.use("/api/interview", interviewRouter)





module.exports=app
