
import UserProfile from "../models/UserProfile.js";

export const createProfile = async (req, res) => {
    try {
        const {
            professionalBackground,
            careerPreferences,
        } = req.body;

        const newProfile = await UserProfile.create({
            professionalBackground,
            careerPreferences,
        });

        return res.status(201).json({
            success: true,
            message: "Profile created successfully!",
            profile: newProfile,
        });

    } catch (error) {
        console.error("Profile creation error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to create profile.",
        });
    }
};
