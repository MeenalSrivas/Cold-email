
import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import resumeRoutes from "./routes/resumeRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";

import dns from "node:dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const app = express();

app.use(
    cors({
        origin: "http://localhost:5173",
    })
);

app.use(express.json());

app.get("/", (req, res) => {
    res.send("Proofr API is running!");
});

app.use("/api/resume", resumeRoutes);
app.use("/api/profiles", profileRoutes);

app.use((err, req, res, next) => {
    console.error(err.message);

    res.status(err.status || 400).json({
        success: false,
        message: err.message || "Something went wrong.",
    });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();
