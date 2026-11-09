import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import 'dotenv/config'
import connectDB from './utils/db.js'
import userRoute from './routes/userRoute.js'
import jobRoute from './routes/jobRoute.js'
import companyRoute from './routes/companyRoute.js'
import applicationRoute from './routes/applicationRoute.js'
import multer from 'multer'

const app = express();
const PORT = 3000

const allowedOrigins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
    origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
            return;
        }
        callback(new Error("Origin is not allowed by CORS"));
    },
    credentials: true
}))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())

app.use('/api/v1/user', userRoute)
app.use('/api/v1/job', jobRoute)
app.use('/api/v1/company', companyRoute)
app.use('/api/v1/application', applicationRoute)

app.get('/',(req, res)=>{
    res.send("Hello world!")
})

app.use((error, req, res, next) => {
    if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
            message: "Profile image size must be 5 MB or less.",
            success: false
        });
    }

    if (error instanceof Error && /(profile image|PDF, DOC, or DOCX resume)/i.test(error.message)) {
        return res.status(400).json({
            message: error.message,
            success: false
        });
    }

    return next(error);
});

connectDB();
app.listen(PORT,()=>{
    console.log(`Server is running at port ${PORT}`);
    
})