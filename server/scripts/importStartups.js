
import "dotenv/config";

import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Startup from "../models/Startup.js";
import { fetchYCStartups } from "../services/ycService.js";


import dns from "node:dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

function mapStartup(company) {
    const city = company.locations?.[0] || null;

    return {
        yc: {
            companyId: String(company.id),
            profileUrl: company.url || null,
            batch: company.batch || null,
            status: company.status || null,
        },

        basicInfo: {
            name: company.name,
            oneLiner: company.one_liner || null,
            description: company.long_description || null,
            website: company.website || null,
            logoUrl: company.small_logo_url || null,
        },

        classification: {
            industry: company.industries || [],
            tags: company.tags || [],
        },

        location: {
            city,
            country: "India",
            hqRegion: "India",
        },

        teamSize: company.team_size ?? null,

        sources: [
            {
                field: "startup_profile",
                value: company.url,
                sourceName: "Y Combinator via ReefAPI",
                sourceUrl: company.url,
                confidence: "high",
            },
        ],
    };
}

async function importStartups() {
    try {
        await connectDB();

        console.log("Starting YC startup import...");

        // Fetch the first page to discover pagination details
        const firstPage = await fetchYCStartups(1);

        const totalPages = firstPage.total_pages || 1;

        console.log(`Total pages available: ${totalPages}`);

        let imported = 0;
        let failed = 0;

        for (let page = 1; page <= totalPages; page++) {
            const pageData =
                page === 1 ? firstPage : await fetchYCStartups(page);

            const companies = pageData.results || [];

            console.log(
                `Processing page ${page}/${totalPages} (${companies.length} companies)`
            );

            for (const company of companies) {
                try {
                    if (!company.id || !company.name) {
                        console.log("Skipping record with missing ID or name");
                        failed++;
                        continue;
                    }

                    const startupData = mapStartup(company);

                    // Match existing records by YC ID or company name.
                    // This also updates our manually seeded sample records.
                    await Startup.findOneAndUpdate(
                        {
                            $or: [
                                { "yc.companyId": String(company.id) },
                                { "basicInfo.name": company.name },
                            ],
                        },
                        {
                            $set: startupData,
                        },
                        {
                            upsert: true,
                            returnDocument: "after",
                            runValidators: true,
                            setDefaultsOnInsert: true,
                        }
                    );

                    imported++;
                } catch (error) {
                    failed++;
                    console.error(
                        `Failed to import ${company.name}:`,
                        error.message
                    );
                }
            }
        }


        console.log("\nYC import completed!");
        console.log("Processed successfully:", imported);
        console.log("Failed:", failed);
        console.log(
            "Total startups in database:",
            await Startup.countDocuments()
        );
    } catch (error) {
        console.error("YC import failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
        console.log("MongoDB connection closed.");
    }
}

importStartups();
