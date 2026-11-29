// Transparent, rule-based analysis that runs entirely in the browser.
// These are ESTIMATES based on keyword matching and formatting rules. They are not
// what any specific employer or Applicant Tracking System (ATS) will compute.

import { SKILL_LIBRARY, type SkillDef } from "./content/skills";
import type { AnalysisCheck } from "./types";

function escapeRegExp(text: string) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Builds a matcher for one term. Very short terms ("C", "R", "Go", "JS") are matched
 * case-sensitively so ordinary words like "go" don't count as the Go language.
 */
function termMatcher(term: string): RegExp {
    const caseSensitive = term.length <= 2 || term === "Go";
    return new RegExp(
        `(?<![A-Za-z0-9+#.])${escapeRegExp(term)}(?![A-Za-z0-9+#])`,
        caseSensitive ? "" : "i"
    );
}

const MATCHERS: { def: SkillDef; patterns: RegExp[] }[] = SKILL_LIBRARY.map((def) => ({
    def,
    patterns: [def.name, ...(def.aliases ?? [])].map(termMatcher),
}));

/** Returns the canonical skill definitions mentioned anywhere in the text. */
export function extractSkills(text: string): SkillDef[] {
    return MATCHERS.filter(({ patterns }) => patterns.some((p) => p.test(text))).map((m) => m.def);
}

export type KeywordComparison = {
    matched: SkillDef[];
    missing: SkillDef[];
    matchScore: number;
    techScore: number;
};

export function compareKeywords(resumeText: string, jobText: string): KeywordComparison | null {
    const jobSkills = extractSkills(jobText);
    if (jobSkills.length === 0) return null;

    const resumeSkills = new Set(extractSkills(resumeText).map((s) => s.name));
    const matched = jobSkills.filter((s) => resumeSkills.has(s.name));
    const missing = jobSkills.filter((s) => !resumeSkills.has(s.name));

    const techJob = jobSkills.filter((s) => s.category !== "Soft skill");
    const techMatched = techJob.filter((s) => resumeSkills.has(s.name));

    return {
        matched,
        missing,
        matchScore: Math.round((matched.length / jobSkills.length) * 100),
        techScore: techJob.length ? Math.round((techMatched.length / techJob.length) * 100) : 100,
    };
}

const ACTION_VERBS = [
    "built", "developed", "designed", "led", "created", "implemented", "improved", "reduced",
    "increased", "automated", "launched", "managed", "analyzed", "optimized", "organized",
    "collaborated", "delivered", "engineered", "deployed", "mentored", "architected", "resolved",
];

function countMatches(text: string, re: RegExp) {
    return (text.match(re) ?? []).length;
}

/**
 * Format and structure checks. Each passed check adds its weight to the score (weights total 100).
 */
export function resumeStructureChecks(text: string): AnalysisCheck[] {
    const lower = text.toLowerCase();
    const words = text.split(/\s+/).filter(Boolean).length;
    const lines = text.split(/\r?\n/);
    const bulletLines = lines.filter((l) => /^\s*([•\-*▪◦‣]|\d+\.)\s+/.test(l)).length;
    const quantified = countMatches(text, /\d+(\.\d+)?\s?(%|\+|x\b|k\b|users|people|hours|ms|seconds)/gi);
    const verbs = ACTION_VERBS.filter((v) => new RegExp(`\\b${v}\\b`, "i").test(text)).length;
    const firstPerson = countMatches(text, /\b(I|me|my)\b/g);

    return [
        {
            id: "email", label: "Email address included", weight: 10,
            passed: /[\w.+-]+@[\w-]+\.[\w.]+/.test(text),
            advice: "Add a professional email address at the top.",
        },
        {
            id: "contact", label: "Phone number or profile link", weight: 5,
            passed: /(\+?\d[\d\s().-]{7,}\d)|linkedin\.com|github\.com/i.test(text),
            advice: "Add a phone number and a LinkedIn or GitHub link.",
        },
        {
            id: "education", label: "Education section", weight: 10,
            passed: /\beducation\b/i.test(text),
            advice: "Add a section titled “Education” with your school, degree and graduation date.",
        },
        {
            id: "experience", label: "Experience or Projects section", weight: 15,
            passed: /\b(experience|projects?)\b/i.test(lower),
            advice: "Add an “Experience” or “Projects” section. Projects count when you're a student.",
        },
        {
            id: "skills", label: "Skills section", weight: 10,
            passed: /\b(skills|technologies|tech stack)\b/i.test(text),
            advice: "Add a “Skills” section so keyword scanners can find your tools quickly.",
        },
        {
            id: "length", label: "Length fits about one page (250–900 words)", weight: 10,
            passed: words >= 250 && words <= 900,
            advice: words < 250
                ? `Your resume has about ${words} words. Add project and experience details.`
                : `Your resume has about ${words} words. Trim it toward one page.`,
        },
        {
            id: "bullets", label: "Uses bullet points (5+)", weight: 10,
            passed: bulletLines >= 5,
            advice: "Describe experience with bullet points instead of paragraphs.",
        },
        {
            id: "quantified", label: "Quantified achievements (3+ numbers)", weight: 10,
            passed: quantified >= 3,
            advice: "Add numbers: users served, % improved, time saved, team size.",
        },
        {
            id: "verbs", label: "Strong action verbs (5+ different)", weight: 10,
            passed: verbs >= 5,
            advice: "Start bullets with verbs like built, designed, led, automated, improved.",
        },
        {
            id: "pronouns", label: "Avoids first-person pronouns", weight: 5,
            passed: firstPerson <= 2,
            advice: "Remove “I”, “me” and “my”. Resume bullets are written without pronouns.",
        },
        {
            id: "dates", label: "Includes dates", weight: 5,
            passed: /\b(19|20)\d{2}\b/.test(text),
            advice: "Add dates (month and year) to education, experience and projects.",
        },
    ];
}

export function scoreChecks(checks: AnalysisCheck[]) {
    return checks.reduce((sum, c) => sum + (c.passed ? c.weight : 0), 0);
}

// ---------- Interview answer feedback ----------

export type AnswerFeedback = { positive: string[]; improve: string[] };

/**
 * Simple writing heuristics for a practice answer. It can't judge content quality,
 * only structure signals that interviewers commonly look for.
 */
export function answerFeedback(
    answer: string,
    opts: { behavioral: boolean; starParts?: Record<string, string> }
): AnswerFeedback {
    const positive: string[] = [];
    const improve: string[] = [];
    const words = answer.split(/\s+/).filter(Boolean).length;

    if (words < 60) improve.push(`Only ${words} words. Most strong answers run 150–300 words (1–2 minutes spoken).`);
    else if (words > 400) improve.push(`About ${words} words is long. Aim for 150–300 so you stay focused.`);
    else positive.push(`Good length (${words} words, roughly ${Math.max(1, Math.round(words / 150))} min spoken).`);

    if (/\d/.test(answer)) positive.push("You used numbers, which makes impact concrete.");
    else improve.push("Add a number if you can (time saved, users, grade, team size).");

    if (opts.behavioral && opts.starParts) {
        const missing = Object.entries(opts.starParts)
            .filter(([, v]) => v.trim().split(/\s+/).filter(Boolean).length < 8)
            .map(([k]) => k[0].toUpperCase() + k.slice(1));
        if (missing.length === 0) positive.push("All four STAR parts have substance.");
        else improve.push(`Expand these STAR parts: ${missing.join(", ")}.`);

        const iCount = countMatches(answer, /\bI\b/g);
        const weCount = countMatches(answer, /\bwe\b/gi);
        if (weCount > iCount) improve.push("You said “we” more than “I”. Make your own contribution clear.");
        else if (iCount > 0) positive.push("You described your own actions clearly.");
    }

    const fillers = countMatches(answer, /\b(um+|uh+|basically|literally|kind of|sort of)\b/gi);
    if (fillers >= 3) improve.push(`Spotted ${fillers} filler words. Trim them for a crisper answer.`);

    return { positive, improve };
}
