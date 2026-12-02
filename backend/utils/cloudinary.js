import {v2 as cloudinary} from "cloudinary";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

dotenv.config({ path: fileURLToPath(new URL("../.env", import.meta.url)) });

const cloudinaryEnvironmentVariables = {
    CLOUDINARY_CLOUD_NAME: "cloud_name",
    CLOUDINARY_API_KEY: "api_key",
    CLOUDINARY_API_SECRET: "api_secret"
};

const configureCloudinary = () => {
    const config = {};
    const missingConfig = [];

    for (const [environmentName, configName] of Object.entries(cloudinaryEnvironmentVariables)) {
        const value = process.env[environmentName]?.trim();
        if (!value) {
            missingConfig.push(environmentName);
            continue;
        }
        config[configName] = value;
    }

    if (missingConfig.length === 0) {
        cloudinary.config(config);
    }

    return missingConfig;
};

const missingConfig = configureCloudinary();
if (missingConfig.length > 0) {
    console.error(`Missing Cloudinary environment variables: ${missingConfig.join(", ")}`);
}

export const uploadBuffer = (buffer, options) => new Promise((resolve, reject) => {
    const missingConfig = configureCloudinary();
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