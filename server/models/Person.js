
import mongoose from "mongoose";
const sourceSchema = new mongoose.Schema(
    {
        field: String,
        value: mongoose.Schema.Types.Mixed,
        sourceName: String,
        sourceUrl: String,
        verifiedAt: Date,
        confidence: {
            type: String,
            enum: ["high", "medium", "low"],
            default: "medium",
        },
        discoverySource: {
            type: String,
            default: null,
        },

        discoveredAt: {
            type: Date,
            default: null,
        },
    },
    { _id: false }
);

const previousExperienceSchema = new mongoose.Schema(
    {
        company: String,
        role: String,
        duration: String,
    },
    { _id: false }
);

const educationSchema = new mongoose.Schema(
    {
        institution: String,
        degree: String,
    },
    { _id: false }
);

const emailAttemptSchema = new mongoose.Schema(
    {
        provider: {
            type: String,
            required: true,
        },
        searchedAt: {
            type: Date,
            default: Date.now,
        },
        result: {
            type: String,
            enum: [
                "found",
                "not_found",
                "verification_failed",
                "error",
            ],
        },
    },
    { _id: false }
);

const personSchema = new mongoose.Schema(

    {
        ycUserId: {
            type: String,
            default: null,
        },

        founderUrl: {
            type: String,
            default: null,
        },

        twitterUrl: {
            type: String,
            default: null,
        },
        // Person's basic information
        name: {
            type: String,
            required: true,
            trim: true,
        },

        startupId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Startup",
            required: true,
        },

        currentRole: {
            type: String,
            trim: true,
        },

        isFounder: {
            type: Boolean,
            default: false,
        },

        // Professional background
        previousExperience: [previousExperienceSchema],

        education: [educationSchema],

        skills: [String],

        location: {
            city: String,
            state: String,
            country: {
                type: String,
                default: "India",
            },
        },

        linkedinUrl: {
            type: String,
            trim: true,
        },

        // Email information
        email: {
            type: String,
            lowercase: true,
            trim: true,
            default: null,
        },

        emailStatus: {
            type: String,
            enum: [
                "unknown",
                "unverified",
                "verified",
                "invalid",
            ],
            default: "unknown",
        },

        emailSource: {
            type: String,
            default: null,
        },

        emailVerifiedAt: {
            type: Date,
            default: null,
        },

        // Email discovery and fallback system
        emailDiscovery: {
            status: {
                type: String,
                enum: [
                    "not_searched",
                    "searching",
                    "found",
                    "not_found",
                    "verification_failed",
                ],
                default: "not_searched",
            },

            attempts: [emailAttemptSchema],
        },

        // Data sources and verification
        sources: [sourceSchema],

        lastVerifiedAt: Date,
    },
    {
        timestamps: true,
    }
);

// Indexes for faster queries
personSchema.index(
    { ycUserId: 1 },
    { unique: true, sparse: true }
);
personSchema.index({ startupId: 1 });
personSchema.index({ currentRole: 1 });
personSchema.index({ linkedinUrl: 1 }, { sparse: true });
personSchema.index({ email: 1 }, { sparse: true });
personSchema.index({ emailStatus: 1 });
personSchema.index({ "emailDiscovery.status": 1 });

export default mongoose.model("Person", personSchema);