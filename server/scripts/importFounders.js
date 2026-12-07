
import "dotenv/config";

import mongoose from "mongoose";
import connectDB from "../config/db.js";

import Startup from "../models/Startup.js";
import Person from "../models/Person.js";
import dns from "node:dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const API_URL =
    "https://api.reefapi.com/ycombinator/v1/company";

const PILOT_LIMIT = 5;

async function fetchCompanyDetails(slug) {
    const response = await fetch(API_URL, {
        method: "POST",
        headers: {
            "x-api-key": process.env.REEF_API_KEY,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            company: slug,
        }),
    });

    const result = await response.json();

    if (!response.ok || !result.ok) {
        throw new Error(
            result.error?.message || `HTTP ${response.status}`
        );
    }

    return result.data;
}

function getCompanySlug(profileUrl) {
    if (!profileUrl) return null;

    const url = new URL(profileUrl);

    return url.pathname
        .split("/")
        .filter(Boolean)
        .pop();
}


async function saveFounder(founder, startup) {
    const sourceUrl = founder.founder_url || founder.linkedin_url || null;

    const sourceFields = [
        "name",
        "currentRole",
        "isFounder",
        "linkedinUrl",
        "founderUrl",
        "twitterUrl",
    ];

    const sources = sourceFields
        .filter((field) => {
            const value = {
                name: founder.name,
                currentRole: founder.title || "Founder",
                isFounder: true,
                linkedinUrl: founder.linkedin_url,
                founderUrl: founder.founder_url,
                twitterUrl: founder.twitter_url,
            }[field];

            return value !== undefined && value !== null && value !== "";
        })
        .map((field) => ({
            field,
            sourceName: "Y Combinator via ReefAPI",
            sourceUrl,
            verifiedAt: new Date(),
            confidence: "high",
        }));

    const founderData = {
        name: founder.name,
        currentRole: founder.title || "Founder",
        isFounder: true,
        startupId: startup._id,
        linkedinUrl: founder.linkedin_url || undefined,
        founderUrl: founder.founder_url || undefined,
        twitterUrl: founder.twitter_url || undefined,
        sources,
    };

    if (founder.user_id != null) {
        founderData.ycUserId = String(founder.user_id);
    }

    let existingPerson = null;

    if (founderData.ycUserId) {
        existingPerson = await Person.findOne({
            ycUserId: founderData.ycUserId,
        });
    }

    if (!existingPerson && founderData.linkedinUrl) {
        existingPerson = await Person.findOne({
            startupId: startup._id,
            linkedinUrl: founderData.linkedinUrl,
        });
    }

    if (!existingPerson) {
        existingPerson = await Person.findOne({
            startupId: startup._id,
            name: founder.name,
        });
    }

    if (existingPerson) {
        await Person.updateOne(
            { _id: existingPerson._id },
            { $set: founderData },
            { runValidators: true }
        );

        console.log(`Updated founder: ${founder.name}`);
    } else {
        await Person.create(founderData);
        console.log(`New founder added: ${founder.name}`);
    }
}


async function importFounders() {
    try {
        if (!process.env.REEF_API_KEY) {
            throw new Error("REEF_API_KEY is missing from .env");
        }

        await connectDB();

        console.log("Starting founder import...");

        const startups = await Startup.find({
            "yc.profileUrl": { $exists: true, $ne: null },
        })
            .sort({ createdAt: 1 })
            .limit(PILOT_LIMIT);

        console.log(`Found ${startups.length} startups`);

        let totalFounders = 0;
        let failed = 0;

        for (const startup of startups) {
            try {
                const slug = getCompanySlug(
                    startup.yc.profileUrl
                );

                if (!slug) {
                    console.log(
                        `Skipping ${startup.basicInfo.name}: missing YC profile URL`
                    );
                    failed++;
                    continue;
                }

                console.log(
                    `\nFetching founders for ${startup.basicInfo.name}...`
                );

                const company = await fetchCompanyDetails(slug);

                const founders = company.founders || [];

                console.log(`Found ${founders.length} founders`);

                for (const founder of founders) {
                    if (!founder.name) continue;

                    await saveFounder(founder, startup);
                    totalFounders++;
                }
            } catch (error) {
                failed++;

                console.error(
                    `Failed: ${startup.basicInfo.name}`,
                    error.message
                );
            }
        }

        console.log("\nFounder import completed!");
        console.log("Founders processed:", totalFounders);
        console.log("Failed startups:", failed);

        console.log(
            "Total people in database:",
            await Person.countDocuments()
        );
    } catch (error) {
        console.error("Founder import failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
        console.log("MongoDB connection closed.");
    }
}

importFounders();
