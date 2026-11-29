import multer from "multer";
import { extname } from "node:path";

const storage = multer.memoryStorage();

const imageFileFilter = (req, file, callback) => {
    if (file.mimetype?.startsWith("image/")) {
        callback(null, true);
        return;
    }
    callback(new Error("Please upload a valid profile image."));
};

export const singleUpload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: imageFileFilter
}).single("file");

export const profileUpload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, callback) => {
        const resumeTypes = [
            "application/pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        ];
        const resumeExtensions = [".pdf", ".doc", ".docx"];
        const resumeExtension = extname(file.originalname).toLowerCase();
        const hasResumeType = resumeTypes.includes(file.mimetype) ||
            (!file.mimetype || file.mimetype === "application/octet-stream") &&
            resumeExtensions.includes(resumeExtension);

        if (file.fieldname === "file" && hasResumeType && resumeExtensions.includes(resumeExtension)) {
            callback(null, true);
            return;
        }

        if (file.fieldname === "profilePhoto" && file.mimetype?.startsWith("image/")) {
            callback(null, true);
            return;
        }

        callback(new Error(
            file.fieldname === "file"
                ? "Please upload a PDF, DOC, or DOCX resume."
                : "Please upload a valid profile image."
        ));
    }
}).fields([
    { name: "file", maxCount: 1 },
    { name: "profilePhoto", maxCount: 1 }
]);
