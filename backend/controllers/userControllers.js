import { User } from '../models/userModel.js';
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import { extname } from "node:path";
import { uploadBuffer } from '../utils/cloudinary.js';

// Register
export const register = async (req, res) => {
    try {
        const { fullname, email, phoneNumber, password, role } = req.body;

        if (!fullname || !email || !phoneNumber || !password || !role) {
            return res.status(400).json({
                message: "Something is missing",
                success: false
            })
        } 
        const normalizedFullname = fullname.trim();
        const normalizedEmail = email.trim().toLowerCase();
        const normalizedPhone = String(phoneNumber).replace(/\D/g, "");

        if (normalizedFullname.length < 2 || !["student", "recruiter"].includes(role) ||
            !/^\d{10,15}$/.test(normalizedPhone) || password.length < 6) {
            return res.status(400).json({
                message: "Please provide valid signup information.",
                success: false
            });
        }

        const user = await User.findOne({ email: normalizedEmail });
        if (user) {
            return res.status(400).json({
                message: "User already exist with this email.",
                success: false
            })
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        let profilePhoto = "";
        if (req.file) {
            try {
                const cloudResponse = await uploadBuffer(req.file.buffer, {
                    folder: "job-portal/profile-photos",
                    resource_type: "image"
                });
                profilePhoto = cloudResponse.secure_url;
            } catch (error) {
                console.error("Profile photo upload failed during signup:", {
                    http_code: error.http_code,
                    message: error.message
                });
            }
        }

        await User.create({
            fullname: normalizedFullname,
            email: normalizedEmail,
            phoneNumber: normalizedPhone,
            password: hashedPassword,
            role,
            profile: {
                profilePhoto
            }

        })
        return res.status(201).json({
            message: req.file && !profilePhoto
                ? "Account created successfully. Profile photo upload failed."
                : "Account was created successfully",
            success: true
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Failed to create account.",
            success: false
        })
    }
}

// Login
export const login = async (req, res) => {
    try {
        const { email, password, passwoard, role } = req.body;
        const inputPassword = password || passwoard;

        if (!email || !inputPassword || !role) {
            return res.status(400).json({
                message: "Something is missing.",
                success: false
            })
        }

        const normalizedEmail = String(email).trim().toLowerCase();
        let user = await User.findOne({ email: normalizedEmail });
        if (!user) {
            return res.status(400).json({
                message: "Incorrect email or password.",
                success: false
            })
        }

        const isPasswordMatch = await bcrypt.compare(inputPassword, user.password);
        if (!isPasswordMatch) {
            return res.status(400).json({
                message: "Incorrect email or password.",
                success: false
            })
        }
        // check role is correct or not
        if (role !== user.role) {
            return res.status(400).json({
                message: "Account doesn't exist with current role.",
                success: false
            })
        }
        const tokenData = {
            userId: user._id
        }


        const token = await jwt.sign(tokenData, process.env.SECRET_KEY, { expiresIn: '1d' });

        user = {
            _id: user._id,
            fullname: user.fullname,
            email: user.email,
            phoneNumber: user.phoneNumber,
            role: user.role,
            profile: user.profile
        }
        const cookieOptions = {
            maxAge: 1 * 24 * 60 * 60 * 1000,
            httpOnly: true,
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
            secure: process.env.NODE_ENV === "production",
            path: "/"
        };
        return res.status(200).cookie("token", token, cookieOptions).json({
            message: `Welcome back ${user.fullname}`, user,
            success: true
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Unable to login. Please try again.",
            success: false
        })
    }
}

// LogOut
export const logOut = (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/"
    });

    return res.status(200).json({
        message: "Logged out successfully.",
        success: true
    });
}

// Update Profile
export const updateProfile = async (req, res) => {
    try {
        const { fullname, email, phoneNumber, bio, skills } = req.body;

        const userId = req.id;
        let user = await User.findById(userId);

        if (!user) {
            return res.status(400).json({
                message: "User not found!",
                success: false
            })
        }

        const normalizedEmail = email !== undefined
            ? String(email).trim().toLowerCase()
            : user.email;

        if (email !== undefined && normalizedEmail !== user.email) {
            const existingUser = await User.findOne({ email: normalizedEmail });
            if (existingUser) {
                return res.status(400).json({
                    message: "Email already in use.",
                    success: false
                })
            }
        }

        if (!user.profile) {
            user.profile = {};
        }

        const skillsArray = Array.isArray(skills)
            ? skills.map(skill => skill.trim()).filter(Boolean)
            : typeof skills === "string"
                ? skills.split(",").map(skill => skill.trim()).filter(Boolean)
                : user.profile.skills || [];

        // updating data
        if (fullname) user.fullname = fullname;
        if (email !== undefined) user.email = normalizedEmail;
        if (phoneNumber !== undefined && phoneNumber !== "") {
            const normalizedPhoneNumber = String(phoneNumber).replace(/\D/g, "");
            if (!/^\d{10,15}$/.test(normalizedPhoneNumber)) {
                return res.status(400).json({
                    message: "Please enter a valid phone number.",
                    success: false
                });
            }
            user.phoneNumber = normalizedPhoneNumber;
        }
        if (bio !== undefined) user.profile.bio = bio;
        if (skills !== undefined) user.profile.skills = skillsArray;

        const resumeFile = req.files?.file?.[0] || req.file;
        const uploadedPhoto = req.files?.profilePhoto?.[0];
        if (resumeFile) {
            try {
                const resumeExtension = extname(resumeFile.originalname).toLowerCase();
                if (![".pdf", ".doc", ".docx"].includes(resumeExtension)) {
                    return res.status(400).json({
                        message: "Please upload a PDF, DOC, or DOCX resume.",
                        success: false
                    });
                }

                const cloudResponse = await uploadBuffer(resumeFile.buffer, {
                    folder: "job-portal/resumes",
                    resource_type: "raw",
                    public_id: `${randomUUID()}${resumeExtension}`
                });

                user.profile.resume = cloudResponse.secure_url;
                user.profile.resumeOriginalName = resumeFile.originalname;
            } catch (error) {
                console.error("Resume upload failed:", {
                    http_code: error.http_code,
                    message: error.message
                });
                return res.status(502).json({
                    message: getCloudinaryUploadErrorMessage(error, "resume"),
                    success: false
                });
            }
        }

        if (uploadedPhoto) {
            try {
                const cloudResponse = await uploadBuffer(uploadedPhoto.buffer, {
                    folder: "job-portal/profile-photos",
                    resource_type: "image"
                });
                user.profile.profilePhoto = cloudResponse.secure_url;
            } catch (error) {
                console.error("Profile photo upload failed:", {
                    http_code: error.http_code,
                    message: error.message
                });
                return res.status(502).json({
                    message: getCloudinaryUploadErrorMessage(error, "profile image"),
                    success: false
                });
            }
        }
        await user.save();

        const updatedUser = {
            _id: user._id,
            fullname: user.fullname,
            email: user.email,
            phoneNumber: user.phoneNumber,
            role: user.role,
            profile: user.profile
        };

        return res.status(200).json({
            message: "Profile updated successfully.",
            success: true,
            user: updatedUser
        })
    } catch (error) {
        console.log(error);
        const cloudinaryUploadDenied = error.http_code === 403 ||
            error.message?.includes("unexpected status code - 403");

        return res.status(500).json({
            message: cloudinaryUploadDenied
                ? "File upload failed. Please try again later."
                : error.message || "Something went wrong while updating profile.",
            success: false
        })
    }
}

const getCloudinaryUploadErrorMessage = (error, fileType) => {
    const cloudinaryError = error?.error || error;
    const statusCode = Number(cloudinaryError?.http_code);
    const errorMessage = cloudinaryError?.message || "";

    if (/cloud_name mismatch|invalid cloud_name/i.test(errorMessage)) {
        return `Cloudinary ${fileType} upload failed because CLOUD_NAME is invalid or does not match API_KEY and API_SECRET. Copy all three values from the same Cloudinary product environment, update backend/.env, and restart the backend.`;
    }

    if (statusCode === 403) {
        return `Cloudinary denied permission to upload the ${fileType}. Enable upload/create permission for the configured API key in Cloudinary, then update the backend credentials and restart the server.`;
    }
    if (statusCode === 401) {
        return `Cloudinary rejected the credentials for the ${fileType} upload. Check CLOUD_NAME, API_KEY, and API_SECRET in the backend environment.`;
    }

    return `Cloudinary could not upload the ${fileType}${errorMessage ? `: ${errorMessage}` : "."}`;
};

export const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found!",
                success: false
            });
        }

        return res.status(200).json({
            success: true,
            user: {
                _id: user._id,
                fullname: user.fullname,
                email: user.email,
                phoneNumber: user.phoneNumber,
                role: user.role,
                profile: user.profile
            }
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Something went wrong while fetching profile.",
            success: false
        });
    }
};
