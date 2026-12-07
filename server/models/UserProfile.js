
import mongoose from "mongoose";

const userProfileSchema = new mongoose.Schema(
    {
        professionalBackground: {
            education: [String],
            previousCompanies: [String],
            currentCompany: String,
            currentRole: String,
            workExperience: String,
            technicalSkills: [String],
            projects: [mongoose.Schema.Types.Mixed],
        },

        careerPreferences: {
            interestedRoles: [String],
            preferredTechStack: [String],
            industries: [String],
            startupStages: [String],
            preferredLocations: [String],
        },
    },
    {
        timestamps: true,
    }
);

const UserProfile = mongoose.model("UserProfile", userProfileSchema);

export default UserProfile;
