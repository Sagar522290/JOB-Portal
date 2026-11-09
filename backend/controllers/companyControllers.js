import mongoose from "mongoose";
import { Company } from "../models/companyModel.js"
import { Job } from "../models/jobModel.js";
import { Application } from "../models/applicationModel.js";


// register company
export const registerCompany = async (req, res) => {
    try {
        const { companyName } = req.body;
        const trimmedCompanyName = companyName?.trim();

        if (!trimmedCompanyName) {
            return res.status(400).json({
                message: "Company name required.",
                success: false
            });
        }

        const existingCompany = await Company.findOne({
            userId: req.id,
            name: { $regex: `^${trimmedCompanyName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" }
        });
        if (existingCompany) {
            return res.status(400).json({
                message: "You can't register same company.",
                success: false
            });
        }

        const company = await Company.create({
            name: trimmedCompanyName,
            userId: req.id
        });

        return res.status(201).json({
            message: "Company registered successfully",
            company,
            success: true
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Something went wrong while registering the company.",
            success: false
        });
    }
};

// get all companies
export const getCompany = async (req, res) => {
    try {
        const userId = req.id; // logged in user id
        const companies = await Company.find({ userId });

        if (!companies || companies.length === 0) {
            return res.status(200).json({ companies: [], success: true });
        }

        return res.status(200).json({
            companies,
            success: true
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Something went wrong while fetching companies.",
            success: false
        });
    }
};

// get company by id
export const getCompanyById = async (req, res) => {
    try {
        const companyId = req.params.id;
        if (!mongoose.isValidObjectId(companyId)) {
            return res.status(400).json({
                message: "Invalid company ID.",
                success: false
            });
        }

        const company = await Company.findOne({ _id: companyId, userId: req.id });

        if (!company) {
            return res.status(404).json({
                message: "Company not found",
                success: false
            });
        }
        return res.status(200).json({
            company,
            success: true
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Something went wrong while fetching company details.",
            success: false
        });
    }
};

// update company
export const updateCompany = async (req, res) => {
    try {
        const { name, description, website, location } = req.body;
        const companyId = req.params.id;

        if (!mongoose.isValidObjectId(companyId)) {
            return res.status(400).json({
                message: "Invalid company ID.",
                success: false
            });
        }

        const updateData = {};
        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({
                    message: "Company name cannot be empty.",
                    success: false
                });
            }
            updateData.name = name.trim();
        }
        if (description !== undefined) updateData.description = description;
        if (website !== undefined) updateData.website = website;
        if (location !== undefined) updateData.location = location;

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                message: "No company information provided.",
                success: false
            });
        }

        if (updateData.name) {
            const duplicateCompany = await Company.findOne({
                _id: { $ne: companyId },
                userId: req.id,
                name: { $regex: `^${updateData.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" }
            });
            if (duplicateCompany) {
                return res.status(400).json({
                    message: "You already have a company with this name.",
                    success: false
                });
            }
        }

        const company = await Company.findOneAndUpdate(
            { _id: companyId, userId: req.id },
            updateData,
            { new: true, runValidators: true }
        );

        if (!company) {
            return res.status(404).json({
                message: "Company not found.",
                success: false
            });
        }

        return res.status(200).json({
            message: "Company information updated.",
            company,
            success: true
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Something went wrong while updating the company.",
            success: false
        });
    }
};

export const deleteCompany = async (req, res) => {
    try {
        const companyId = req.params.id;
        if (!mongoose.isValidObjectId(companyId)) {
            return res.status(400).json({
                message: "Invalid company ID.",
                success: false
            });
        }

        const company = await Company.findOne({ _id: companyId, userId: req.id });
        if (!company) {
            return res.status(404).json({
                message: "Company not found.",
                success: false
            });
        }

        const jobs = await Job.find({ company: companyId }).select("_id");
        const jobIds = jobs.map((job) => job._id);
        await Application.deleteMany({ job: { $in: jobIds } });
        await Job.deleteMany({ _id: { $in: jobIds } });
        await company.deleteOne();

        return res.status(200).json({
            message: "Company and its jobs deleted successfully.",
            success: true
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Something went wrong while deleting the company.",
            success: false
        });
    }
};