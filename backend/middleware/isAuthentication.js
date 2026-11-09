import jwt from "jsonwebtoken";
import { User } from "../models/userModel.js";
import mongoose from "mongoose";


const isAuthentication = async (req, res, next) => {
    try {
        const token = req.cookies.token;
        if (!token) {
            return res.status(401).json({
                message: "user not authenticated",
                success: false
            })
        }
        const decode = jwt.verify(token, process.env.SECRET_KEY);
        if (!decode) {
            return res.status(401).json({
                message: "Invalid token",
                success: false
            })
        }

        if (!decode.userId || !mongoose.isValidObjectId(decode.userId)) {
            res.clearCookie("token", {
                httpOnly: true,
                sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
                secure: process.env.NODE_ENV === "production",
                path: "/"
            });
            return res.status(401).json({
                message: "User session is invalid.",
                success: false
            });
        }

        const user = await User.findById(decode.userId).select("role");
        if (!user) {
            res.clearCookie("token", {
                httpOnly: true,
                sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
                secure: process.env.NODE_ENV === "production",
                path: "/"
            });
            return res.status(401).json({
                message: "User session is invalid.",
                success: false
            });
        }

        req.id = decode.userId;
        req.role = user.role;
        next()
    } catch (error) {
        console.log(error);
        return res.status(401).json({
            message: "Invalid or expired session.",
            success: false
        });
    }
}
export default isAuthentication;