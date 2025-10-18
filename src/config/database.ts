import mongoose from  "mongoose";

export const connectDB = async (): Promise<void> => {
    try {
        const mongoURI = process.env["MONGODB_URL"] || "";
        if (!mongoURI) {
            throw new Error("MONGODB_URL is not defined in environment variables");
        }
        await mongoose.connect(mongoURI);
        console.log("Database connected successfully");
        process.on("SIGINT", async () => {
            await mongoose.connection.close();
            console.log("Database connection closed due to application termination");
            process.exit(0);
        })
    } catch (error) {
        throw new Error(`Failed to connect to the database: ${error}`);
    }
}

export const disconnectDB = async (): Promise<void> => {
    try {
        await mongoose.connection.close();
        console.log("Database disconnected successfully");
    } catch (error) {
        console.error("Error disconnecting from the database:", error);
    }
}