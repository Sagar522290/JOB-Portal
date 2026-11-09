import express from "express";
import isAuthentication from "../middleware/isAuthentication.js";
import { getAdminJobs, getAlljobs, getJobId, postJob } from "../controllers/jobControllers.js";
import { isRecruiter } from "../middleware/isRecruiter.js";


const router = express.Router();

router.route('/post').post(isAuthentication, isRecruiter, postJob);
router.route('/get').get(getAlljobs);
router.route("/getadminjobs").get(isAuthentication, isRecruiter, getAdminJobs);
router.route('/get/:id').get(getJobId);

export default router;