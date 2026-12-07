
import "dotenv/config";
import mongoose from "mongoose";

import connectDB from "../config/db.js";
import Startup from "../models/Startup.js";
import Person from "../models/Person.js";
import { findProfessionalEmail } from "../services/skrappService.js";
import dns from "node:dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const PILOT_LIMIT = 5;

function normalizeDomain(website) {
    if (!website) return null;

    try {
        const url = new URL(
            website.startsWith("http") ? website : `https://${website}`
        );

        return url.hostname.replace(/^www\./, "").toLowerCase();
    } catch {
        return null;
    }
}

function createEmailSource(email, domain) {
    return {
        field: "email",
        value: email,
        sourceName: "Skrapp",
        sourceUrl: `https://skrapp.io/`,
        verifiedAt: new Date(),
        confidence: "high",
    };
}

async function enrichPerson(person, startup, domain) {
    console.log(`\nSearching email for: ${person.name}`);

    try {
        await Person.updateOne(
            { _id: person._id },
            {
                $set: {
                    "emailDiscovery.status": "searching",
                },
            }
        );

        const result = await findProfessionalEmail(person.name, domain);

        const email = result.email?.trim().toLowerCase();
        const status = result.quality?.status?.toLowerCase();

        if (!email) {
            await Person.updateOne(
                { _id: person._id },
                {
                    $set: {
                        "emailDiscovery.status": "not_found",
                    },
                    $push: {
                        "emailDiscovery.attempts": {
                            provider: "Skrapp",
                            searchedAt: new Date(),
                            result: "not_found",
                        },
                    },
                }
            );

            console.log("No email found.");
            return "not_found";
        }

        const emailDomain = email.split("@")[1];

        // Only accept emails belonging to this startup's domain.
        if (emailDomain !== domain) {
            console.log("Skipped: returned email domain mismatch.");
            return "error";
        }

        let emailStatus = "unverified";
        let discoveryStatus = "found";
        let attemptResult = "found";

        if (status === "valid") {
            emailStatus = "verified";
        } else if (status === "invalid") {
            emailStatus = "invalid";
            discoveryStatus = "verification_failed";
            attemptResult = "verification_failed";
        }

        const update = {
            email,
            emailStatus,
            emailSource: "Skrapp",
            "emailDiscovery.status": discoveryStatus,
        };

        if (emailStatus === "verified") {
            update.emailVerifiedAt = new Date();
        }

        const emailSource = {
            field: "email",
            value: email,
            sourceName: "Skrapp",
            sourceUrl: "https://skrapp.io/",
            ...(emailStatus === "verified"
                ? { verifiedAt: new Date(), confidence: "high" }
                : { confidence: "medium" }),
        };

        const existingSources = person.sources || [];

        const mergedSources = existingSources.filter(
            (source) =>
                !(source.field === "email" && source.sourceName === "Skrapp")
        );

        mergedSources.push(emailSource);

        await Person.updateOne(
            { _id: person._id },
            {
                $set: {
                    ...update,
                    sources: mergedSources,
                },
                $push: {
                    "emailDiscovery.attempts": {
                        provider: "Skrapp",
                        searchedAt: new Date(),
                        result: attemptResult,
                    },
                },
            },
            { runValidators: true }
        );

        console.log(`Email: ${email}`);
        console.log(`Skrapp status: ${status || "unknown"}`);
        console.log(`Saved status: ${emailStatus}`);

        return emailStatus;
    } catch (error) {
        console.error(`Failed for ${person.name}:`, error.message);

        await Person.updateOne(
            { _id: person._id },
            {
                $set: {
                    "emailDiscovery.status": "not_searched",
                },
                $push: {
                    "emailDiscovery.attempts": {
                        provider: "Skrapp",
                        searchedAt: new Date(),
                        result: "error",
                    },
                },
            }
        );

        return "error";
    }
}

async function enrichFounderEmails() {
    try {
        if (!process.env.SKRAPP_API_KEY) {
            throw new Error("SKRAPP_API_KEY is missing from .env");
        }

        await connectDB();

        console.log("Starting founder email enrichment...");

        const startups = await Startup.find({
            "yc.profileUrl": { $exists: true, $ne: null },
        })
            .sort({ createdAt: 1 })
            .limit(PILOT_LIMIT);

        console.log(`Found ${startups.length} startups`);

        let processed = 0;
        let verified = 0;
        let notFound = 0;
        let skipped = 0;
        let failed = 0;

        for (const startup of startups) {
            const domain = normalizeDomain(startup.basicInfo?.website);

            if (!domain) {
                console.log(`Skipping ${startup.basicInfo.name}: no website domain`);
                skipped++;
                continue;
            }

            console.log(`\n${"=".repeat(45)}`);
            console.log(`Startup: ${startup.basicInfo.name}`);
            console.log(`Domain: ${domain}`);
            console.log("=".repeat(45));

            const people = await Person.find({
                startupId: startup._id,
                isFounder: true,
            });

            for (const person of people) {
                if (
                    person.email &&
                    person.emailStatus === "verified"
                ) {
                    console.log(`Skipping ${person.name}: email already verified`);
                    skipped++;
                    continue;
                }

                // Don't repeatedly spend credits on previous attempts.
                if (
                    person.emailDiscovery?.status === "not_found" ||
                    person.emailDiscovery?.status === "verification_failed" ||
                    person.emailDiscovery?.status === "found"
                ) {
                    console.log(
                        `Skipping ${person.name}: previous discovery attempt exists`
                    );
                    skipped++;
                    continue;
                }

                const result = await enrichPerson(person, startup, domain);

                processed++;

                if (result === "verified") verified++;
                else if (result === "not_found") notFound++;
                else if (result === "error") failed++;
            }
        }

        console.log("\n========== ENRICHMENT SUMMARY ==========");
        console.log("People processed:", processed);
        console.log("Verified emails:", verified);
        console.log("Emails not found:", notFound);
        console.log("Skipped:", skipped);
        console.log("Failed:", failed);
        console.log("Total people in database:", await Person.countDocuments());
    } catch (error) {
        console.error("Enrichment failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
        console.log("MongoDB connection closed.");
    }
}

enrichFounderEmails();
