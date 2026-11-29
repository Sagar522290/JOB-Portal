import {v2 as cloudinary} from "cloudinary";
import dotenv from "dotenv";
dotenv.config();


cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

const missingConfig = ["CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"]
    .filter((name) => !process.env[name]);

if (missingConfig.length > 0) {
    console.error(`Missing Cloudinary environment variables: ${missingConfig.join(", ")}`);
}

export const uploadBuffer = (buffer, options) => new Promise((resolve, reject) => {
    const missingConfig = ["CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"]
        .filter((name) => !process.env[name]);
    if (missingConfig.length > 0) {
        reject(new Error(`Missing Cloudinary environment variables: ${missingConfig.join(", ")}`));
        return;
    }

    const uploadStream = cloudinary.uploader.upload_stream(options, (error, result) => {
        if (error) {
            reject(error);
            return;
        }

        if (!result) {
            reject(new Error("Cloudinary returned no upload result."));
            return;
        }

        resolve(result);
    });

    uploadStream.end(buffer);
});

export default cloudinary;