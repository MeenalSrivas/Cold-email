
import "dotenv/config";
import mongoose from "mongoose";

import connectDB from "./config/db.js";
import Startup from "./models/Startup.js";
import Person from "./models/Person.js";
import dns from "node:dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

// Initial startup dataset
const startupsData = [
    {
        startup: {
            yc: {
                profileUrl: "https://www.ycombinator.com/companies/razorpay",
                batch: "W15",
            },

            basicInfo: {
                name: "Razorpay",
                oneLiner: "Payments and financial infrastructure for businesses",
                website: "https://razorpay.com",
            },

            classification: {
                industry: ["Fintech"],
                subIndustry: ["Payments", "Financial Infrastructure"],
                businessType: "B2B",
                tags: ["Payments", "Payment Gateway", "Fintech"],
            },

            location: {
                city: "Bengaluru",
                state: "Karnataka",
                country: "India",
            },

            sources: [
                {
                    field: "basicInfo.name",
                    sourceName: "Y Combinator",
                    sourceUrl: "https://www.ycombinator.com/companies/razorpay",
                    confidence: "high",
                },
            ],
        },

        people: [
            {
                name: "Harshil Mathur",
                currentRole: "Co-founder",
                isFounder: true,
            },
            {
                name: "Shashank Kumar",
                currentRole: "Co-founder",
                isFounder: true,
            },
        ],
    },

    {
        startup: {
            yc: {
                profileUrl: "https://www.ycombinator.com/companies/meesho",
                batch: "S16",
            },

            basicInfo: {
                name: "Meesho",
                oneLiner: "E-commerce marketplace",
                website: "https://www.meesho.com",
            },

            classification: {
                industry: ["E-commerce"],
                subIndustry: ["Social Commerce", "Online Marketplace"],
                businessType: "Marketplace",
                tags: ["E-commerce", "Social Commerce", "Retail"],
            },

            location: {
                city: "Bengaluru",
                state: "Karnataka",
                country: "India",
            },

            sources: [
                {
                    field: "basicInfo.name",
                    sourceName: "Y Combinator",
                    sourceUrl: "https://www.ycombinator.com/companies/meesho",
                    confidence: "high",
                },
            ],
        },

        people: [
            {
                name: "Vidit Aatrey",
                currentRole: "Co-founder",
                isFounder: true,
            },
            {
                name: "Sanjeev Barnwal",
                currentRole: "Co-founder",
                isFounder: true,
            },
        ],
    },

    {
        startup: {
            yc: {
                profileUrl: "https://www.ycombinator.com/companies/groww",
                batch: "W18",
            },

            basicInfo: {
                name: "Groww",
                oneLiner: "Investment and financial services platform",
                website: "https://groww.in",
            },

            classification: {
                industry: ["Fintech"],
                subIndustry: ["Investments", "Wealth Management"],
                businessType: "B2C",
                tags: ["Investing", "Wealth Management", "Fintech"],
            },

            location: {
                city: "Bengaluru",
                state: "Karnataka",
                country: "India",
            },

            sources: [
                {
                    field: "basicInfo.name",
                    sourceName: "Y Combinator",
                    sourceUrl: "https://www.ycombinator.com/companies/groww",
                    confidence: "high",
                },
            ],
        },

        people: [
            {
                name: "Lalit Keshre",
                currentRole: "Co-founder",
                isFounder: true,
            },
            {
                name: "Harsh Jain",
                currentRole: "Co-founder",
                isFounder: true,
            },
            {
                name: "Neeraj Singh",
                currentRole: "Co-founder",
                isFounder: true,
            },
            {
                name: "Ishan Bansal",
                currentRole: "Co-founder",
                isFounder: true,
            },
        ],
    },

    {
        startup: {
            yc: {
                profileUrl: "https://www.ycombinator.com/companies/landeed",
                batch: "S22",
            },

            basicInfo: {
                name: "Landeed",
                oneLiner: "Property information and search platform",
                website: "https://landeed.com",
            },

            classification: {
                industry: ["Proptech"],
                subIndustry: ["Property Data", "Real Estate Technology"],
                businessType: "B2B",
                tags: ["Real Estate", "Property Data", "Technology"],
            },

            location: {
                city: "Hyderabad",
                state: "Telangana",
                country: "India",
            },

            sources: [
                {
                    field: "basicInfo.name",
                    sourceName: "Y Combinator",
                    sourceUrl: "https://www.ycombinator.com/companies/landeed",
                    confidence: "high",
                },
            ],
        },

        people: [
            {
                name: "Sanjay Mandava",
                currentRole: "Founder",
                isFounder: true,
            },
        ],
    },
];

async function seedDatabase() {
    try {
        console.log("Connecting to database...");
        await connectDB();

        console.log("Database connection successful!");

        for (const item of startupsData) {
            // Find or create startup
            const startup = await Startup.findOneAndUpdate(
                { "basicInfo.name": item.startup.basicInfo.name },
                { $set: item.startup },
                {
                    new: true,
                    upsert: true,
                    runValidators: true,
                    setDefaultsOnInsert: true,
                }
            );

            console.log(`Startup saved: ${startup.basicInfo.name}`);

            // Find or create associated people
            for (const personData of item.people) {
                await Person.findOneAndUpdate(
                    {
                        startupId: startup._id,
                        name: personData.name,
                    },
                    {
                        $set: {
                            ...personData,
                            startupId: startup._id,
                        },
                    },
                    {
                        new: true,
                        upsert: true,
                        runValidators: true,
                        setDefaultsOnInsert: true,
                    }
                );

                console.log(`Person saved: ${personData.name}`);
            }
        }

        console.log("Database seeding completed successfully!");

        const startupCount = await Startup.countDocuments();
        const personCount = await Person.countDocuments();

        console.log("Total startups:", startupCount);
        console.log("Total people:", personCount);
    } catch (error) {
        console.error("Seeding failed:", error);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
        console.log("MongoDB connection closed.");
    }
}

seedDatabase();
