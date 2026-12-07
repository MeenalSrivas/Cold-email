
const API_URL = "https://api.skrapp.io/api/v2/find";

export async function findProfessionalEmail(name, domain) {
    const apiKey = process.env.SKRAPP_API_KEY;

    if (!apiKey) {
        throw new Error("SKRAPP_API_KEY is missing from .env");
    }

    const params = new URLSearchParams({
        fullName: name,
        domain,
    });

    const response = await fetch(`${API_URL}?${params}`, {
        method: "GET",
        headers: {
            "X-Access-Key": apiKey,
            "Content-Type": "application/json",
        },
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.message || result.error || `Skrapp HTTP ${response.status}`
        );
    }

    return result;
}
