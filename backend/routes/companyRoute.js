import express from "express";
import isAuthentication from "../middleware/isAuthentication.js";
import { deleteCompany, getCompany, getCompanyById, registerCompany, updateCompany } from "../controllers/companyControllers.js";
import { singleUpload } from "../middleware/multer.js";
import { isRecruiter } from "../middleware/isRecruiter.js";


const router = express.Router();

router.route("/register").post(isAuthentication, isRecruiter, registerCompany);
router.route("/get").get(isAuthentication, isRecruiter, getCompany);
router.route("/get/:id").get(isAuthentication, isRecruiter, getCompanyById);
router.route("/update/:id").put(isAuthentication, isRecruiter, singleUpload, updateCompany);
router.route("/delete/:id").delete(isAuthentication, isRecruiter, deleteCompany);

export default router;