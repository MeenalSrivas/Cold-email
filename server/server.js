import express from "express";
import cors from "cors";

import resumeRoutes from "./routes/resumeRoutes.js";

const app = express();

app.use(
    cors({
        origin: "http://localhost:5173",
    })
);

app.use(express.json());

// Health check
app.get("/", (req, res) => {
    res.send("Proofr API is running!");
});

// Resume routes
app.use("/api/resume", resumeRoutes);

// Central error handler
app.use((err, req, res, next) => {
    console.error(err.message);

    res.status(err.status || 400).json({
        success: false,
        message: err.message || "Something went wrong.",
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});