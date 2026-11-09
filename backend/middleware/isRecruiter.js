export const isRecruiter = (req, res, next) => {
    if (req.role !== "recruiter") {
        return res.status(403).json({
            message: "Recruiter access required.",
            success: false
        });
    }

    next();
};

export const isStudent = (req, res, next) => {
    if (req.role !== "student") {
        return res.status(403).json({
            message: "Student access required.",
            success: false
        });
    }

    next();
};
