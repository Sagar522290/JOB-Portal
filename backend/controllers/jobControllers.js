import { Job } from "../models/jobModel.js";
import mongoose from "mongoose";
import { Company } from "../models/companyModel.js";


// Job register for Admin
export const postJob = async (req, res) => {
    try {
        const { title, description, requirements, location, salary, jobType, experience, position, companyId } = req.body;
        const userId = req.id;

        if (!title || !description || !requirements || !location || !salary || !jobType || !experience || !position || !companyId) {
            return res.status(404).json({
                message: "Something is missing.",
                success: false
            })
        }
        if (!mongoose.isValidObjectId(companyId)) {
            return res.status(400).json({
                message: "Invalid company ID.",
                success: false
            });
        }
        const company = await Company.findOne({ _id: companyId, userId });
        if (!company) {
            return res.status(403).json({
                message: "You can only create jobs for your own companies.",
                success: false
            });
        }
        const job = await Job.create({
            title,
            description,
            requirements: requirements.split(","),
            salary: Number(salary),
            location,
            jobType,
            experience: experience,
            position,
            company: companyId,
            created_by: userId

        })
        return res.status(201).json({
            message: "New job created successfully.",
            job,
            success: true
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Failed to create job",
            success: false
        });
    }
}

// get alljobs for student
export const getAlljobs = async (req, res) => {
    try {
        const keyword = req.query.keyword || "";
        const query = {
            $or: [
                { title: { $regex: keyword, $options: "i" } },
                { description: { $regex: keyword, $options: "i" } }
            ]
        }
        const jobs = await Job.find(query).populate("company", "name").populate("created_by", "fullname email");
        if (!jobs) {
            return res.status(400).json({
                message: "Jobs not found",
                success: false
            })
        }
        const jobsWithApplicantCount = jobs.map((job) => ({
            ...job.toObject(),
            applicantCount: Array.isArray(job.applications) ? job.applications.length : 0
        }));

        return res.status(200).json({
            jobs: jobsWithApplicantCount,
            success: true
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Something went wrong while fetching jobs.",
            success: false
        });
    }
}

// get Job Id for student
export const getJobId = async (req, res) => {
    try {
        const jobId = req.params.id;
        if (!mongoose.isValidObjectId(jobId)) {
            return res.status(400).json({
                message: "Invalid job ID.",
                success: false
            });
        }
        const job = await Job.findById(jobId)
            .populate("company", "name description website location")
            .populate({
                path: "applications",
                populate: {
                    path: "applicant",
                    select: "_id"
                }
            });
        if (!job) {
            return res.status(404).json({
                message: "Jobs not found.",
                success: false
            })
        }
        return res.status(200).json({
            job,
            success: true
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Something went wrong while fetching the job.",
            success: false
        });
    }
}

// get all jobs for admin
export const getAdminJobs = async (req, res) => {
    try {
        const adminId = req.id;
        const jobs = await Job.find({ created_by: adminId }).populate("company", "name")
        if (jobs.length === 0) {
            return res.status(200).json({ jobs: [], success: true });
        }
        const jobsWithApplicantCount = jobs.map((job) => ({
            ...job.toObject(),
            applicantCount: Array.isArray(job.applications) ? job.applications.length : 0
        }));

        return res.status(200).json({
            jobs: jobsWithApplicantCount,
            success: true
        })

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Something went wrong while fetching admin jobs.",
            success: false
        });
    }
}