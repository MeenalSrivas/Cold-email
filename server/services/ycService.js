
const API_URL =
    "https://api.reefapi.com/ycombinator/v1/directory";

export async function fetchYCStartups(page = 1) {
    const apiKey = process.env.REEF_API_KEY;

    if (!apiKey) {
        throw new Error("REEF_API_KEY is missing from .env");
    }

    const response = await fetch(API_URL, {
        method: "POST",
        headers: {
            "x-api-key": apiKey,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            region: "India",
            page,
        }),
    });

    const result = await response.json();

    if (!response.ok || !result.ok) {
        throw new Error(
            result.error?.message || `ReefAPI error: ${response.status}`
        );
    }

    return result.data;
}
