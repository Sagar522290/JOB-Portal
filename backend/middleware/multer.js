import multer from "multer";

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

        if (file.fieldname === "file" && resumeTypes.includes(file.mimetype)) {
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
