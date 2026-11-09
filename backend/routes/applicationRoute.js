import express from "express";
import isAuthentication from "../middleware/isAuthentication.js";
import { applyJob, getAppliedJobs,getApplicants, updateStatus } from "../controllers/applicationControllers.js";
import { isRecruiter, isStudent } from "../middleware/isRecruiter.js";


const router = express.Router();

router.route("/apply/:id").post(isAuthentication, isStudent, applyJob);
router.route("/get").get(isAuthentication, getAppliedJobs );
router.route("/:id/applicants").get(isAuthentication, isRecruiter, getApplicants);
router.route("/status/:id/update").post(isAuthentication, isRecruiter, updateStatus);

export default router;