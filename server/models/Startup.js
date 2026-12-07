
import mongoose from "mongoose";

// Track where each piece of information came from
const sourceSchema = new mongoose.Schema(
    {
        field: {
            type: String,
            required: true,
        },

        value: mongoose.Schema.Types.Mixed,

        sourceName: String,

        sourceUrl: String,

        verifiedAt: Date,

        confidence: {
            type: String,
            enum: ["high", "medium", "low"],
            default: "medium",
        },
    },
    { _id: false }
);

const startupSchema = new mongoose.Schema(
    {
        // YC information
        yc: {
            companyId: {
                type: String,
                unique: true,
                sparse: true,
            },

            profileUrl: String,

            batch: String,

            status: String,
        },

        // Basic company information
        basicInfo: {
            name: {
                type: String,
                required: true,
                unique: true,
                trim: true,
            },

            oneLiner: String,

            description: String,

            website: String,

            linkedinUrl: String,

            logoUrl: String,
        },

        // Company classification
        classification: {
            industry: [String],

            subIndustry: [String],

            businessType: {
                type: String,
            },

            tags: [String],

            fundingStage: {
                type: String,
            },
        },

        // Company location
        location: {
            city: String,

            state: String,

            country: {
                type: String,
                default: "India",
            },

            hqRegion: String,
        },

        // Team size
        teamSize: {
            type: Number,
            default: null,
        },

        // Technology used by the startup
        techStack: [String],

        // Information sources
        sources: [sourceSchema],

        lastVerifiedAt: Date,
    },
    {
        timestamps: true,
    }
);

export default mongoose.model("Startup", startupSchema);