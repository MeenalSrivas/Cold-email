
const TECHNICAL_SKILLS = [
    "JavaScript",
    "TypeScript",
    "Python",
    "HTML",
    "CSS",
    "React",
    "React.js",
    "Next.js",
    "Node.js",
    "Express.js",
    "REST APIs",
    "JWT Authentication",
    "MongoDB",
    "PostgreSQL",
    "MySQL",
    "Tailwind CSS",
    "FastAPI",
    "Django",
    "Flask",
    "Git",
    "GitHub",
    "VS Code",
    "Postman",
    "Figma",
    "Firebase",
    "Supabase",
    "Vite",
    "Chrome Extensions API",
    "Groq API",
    "Google Gemini",
];

const normalizeLine = (line) => {
    return line
        .replace(/\u00a0/g, " ")
        .replace(/[•●▪►]/g, "")
        .replace(/\s+/g, " ")
        .trim();
};

const cleanLines = (text) => {
    return text
        .split(/\r?\n/)
        .map(normalizeLine)
        .filter((line) => {
            if (!line) return false;

            // Remove PDF page footers
            if (/^--\s*\d+\s+of\s+\d+\s*--$/i.test(line)) {
                return false;
            }

            return true;
        });
};

const extractSections = (lines) => {
    const sections = {
        education: [],
        experience: [],
        skills: [],
        projects: [],
        other: [],
    };

    let currentSection = "other";

    const headings = {
        education: ["education", "academic background"],
        experience: [
            "experience",
            "work experience",
            "professional experience",
            "employment history",
        ],
        skills: [
            "skills",
            "technical skills",
            "tech stack",
            "technologies",
        ],
        projects: [
            "projects",
            "personal projects",
            "academic projects",
        ],
    };

    for (const line of lines) {
        const heading = line
            .toLowerCase()
            .replace(/[:\-–—]/g, "")
            .trim();

        const matchedSection = Object.entries(headings).find(
            ([, values]) => values.includes(heading)
        );

        if (matchedSection) {
            currentSection = matchedSection[0];
            continue;
        }

        sections[currentSection].push(line);
    }

    return sections;
};

const extractTechnicalSkills = (lines) => {
    const searchableText = lines.join(" ").toLowerCase();

    return TECHNICAL_SKILLS.filter((skill) => {
        const escapedSkill = skill.replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );

        const regex = new RegExp(
            `(^|[^a-z0-9])${escapedSkill.toLowerCase()}([^a-z0-9]|$)`,
            "i"
        );

        return regex.test(searchableText);
    });
};

const extractExperienceEntries = (lines) => {
    const entries = [];

    const datePattern =
        /(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{4}\s*[–—-]\s*(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{4}|present|current)/i;

    for (let i = 0; i < lines.length; i++) {
        const titleLine = lines[i];
        const dateMatch = titleLine.match(datePattern);

        if (!dateMatch) continue;

        const role = titleLine
            .replace(datePattern, "")
            .trim();

        const dates = dateMatch[0];

        const companyLine = lines[i + 1] || "";

        const company = companyLine
            .replace(/,\s*.+$/, "")
            .trim();

        const location = companyLine.match(/,\s*(.+)$/)?.[1] || "";

        entries.push({
            role,
            company,
            location,
            dates,
            description: [],
        });

        i++;
    }

    return entries;
};

const extractEducation = (lines) => {
    return lines.filter((line) => {
        return (
            !/^cgpa\s*:/i.test(line) &&
            !/^gpa\s*:/i.test(line) &&
            !/^grade\s*:/i.test(line)
        );
    });
};

const extractProjects = (lines) => {
    const projects = [];
    let currentProject = null;

    for (const line of lines) {
        // Ignore demo/source link lines
        if (/^(live demo|source code)/i.test(line)) {
            continue;
        }

        // Project title generally contains a separator and tech stack
        if (line.includes("|")) {
            if (currentProject) {
                projects.push(currentProject);
            }

            const [name, ...techParts] = line.split("|");

            currentProject = {
                name: name.trim(),
                technologies: techParts
                    .join("|")
                    .split(",")
                    .map((tech) => tech.trim())
                    .filter(Boolean),
                description: [],
            };

            continue;
        }

        // Attach description and wrapped continuation lines
        if (currentProject) {
            currentProject.description.push(line);
        }
    }

    if (currentProject) {
        projects.push(currentProject);
    }

    return projects;
};

export const parseResumeText = (rawText) => {

    const lines = cleanLines(rawText);
    const sections = extractSections(lines);

    const experienceEntries = extractExperienceEntries(
        sections.experience
    );

    const currentExperience = experienceEntries[0] || {};

    return {
        education: extractEducation(sections.education),

        previousCompanies: experienceEntries
            .slice(1)
            .map((entry) => entry.company),

        currentCompany: currentExperience.company || "",

        currentRole: currentExperience.role || "",

        workExperience: experienceEntries
            .map((entry) => entry.dates)
            .join(", "),

        experienceEntries,

        technicalSkills: extractTechnicalSkills(
            sections.skills
        ),

        projects: extractProjects(sections.projects),
    };
};
