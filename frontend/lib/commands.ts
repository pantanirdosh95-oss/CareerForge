// Forger: the in-app assistant. Currently rule-based (the AI mentor is incoming). It understands a fixed set of phrasings
// and answers ONLY from the user's stored data. It is not an AI model; anything it
// can't handle gets an honest fallback instead of a made-up answer.

import { QUESTION_BANK } from "./content/interview";
import { citation, reflectionForDay } from "./content/stoic";
import {
    applicationStats, briefing, interviewStats, levelInfo, readiness, recommendProjects, roadmap, skillGap, xpBreakdown,
} from "./selectors";
import type { AppData, Settings } from "./types";

export type CommandLink = { label: string; href: string };
export type CommandResult = {
    reply: string;
    links?: CommandLink[];
    navigate?: string;
    settings?: Partial<Settings>;
};

export const PAGES: { href: string; label: string; words: string[] }[] = [
    { href: "/dashboard", label: "Dashboard", words: ["dashboard", "home", "command center", "overview"] },
    { href: "/roadmap", label: "Roadmap", words: ["roadmap", "journey", "path", "stages"] },
    { href: "/applications", label: "Applications", words: ["applications", "application", "tracker", "jobs", "kanban", "board"] },
    { href: "/resumes", label: "Resumes", words: ["resumes", "resume", "cv"] },
    { href: "/skills", label: "Skills", words: ["skills", "skill", "learning plan", "gap"] },
    { href: "/projects", label: "Project Lab", words: ["projects", "project lab", "portfolio"] },
    { href: "/interview", label: "Interview Prep", words: ["interview", "interviews", "practice"] },
    { href: "/career-center", label: "Career Center", words: ["career center", "guides", "resources", "library"] },
    { href: "/reflections", label: "Reflections", words: ["reflections", "reflection", "journal", "stoic"] },
    { href: "/activity", label: "Activity", words: ["activity", "history", "log"] },
    { href: "/profile", label: "Profile", words: ["profile", "account"] },
    { href: "/settings", label: "Settings", words: ["settings", "preferences", "options"] },
];

export const EXAMPLES = [
    "What should I focus on?",
    "How many applications are pending?",
    "Add application at Google for SWE Intern",
    "What skills am I missing?",
    "What project should I build?",
    "Quiz me with an interview question",
    "What's my level?",
];

function findPage(text: string) {
    const t = text.toLowerCase();
    // prefer the longest matching phrase ("career center" over "career")
    let best: (typeof PAGES)[number] | null = null;
    let len = 0;
    for (const p of PAGES) for (const w of p.words) if (new RegExp(`\\b${w}\\b`).test(t) && w.length > len) { best = p; len = w.length; }
    return best;
}

function findApplication(data: AppData, text: string) {
    const t = text.toLowerCase();
    return [...data.applications].sort((a, b) => b.company.length - a.company.length).find((a) => t.includes(a.company.toLowerCase()));
}

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;

export function runCommand(input: string, data: AppData, now: number): CommandResult {
    const raw = input.trim();
    const t = raw.toLowerCase().replace(/[?!.]+$/g, "");
    if (!t) return { reply: "I'm listening. Try one of the suggestions below." };

    if (/^(help|commands|what can you do|\?)$/.test(t) || /what can you (do|help)/.test(t)) {
        return {
            reply: "I can navigate, answer questions about your progress from your saved data, start new applications, quiz you, share a reflection, and change settings. I'm rule-based, not an AI model, so I understand a fixed set of phrasings. Try:\n• " + EXAMPLES.join("\n• "),
        };
    }

    // Settings
    const theme = t.match(/\b(dark|light)\s*(mode|theme)\b/);
    if (theme) return { reply: `Switching to ${theme[1]} mode.`, settings: { theme: theme[1] as "dark" | "light" } };
    const hud = t.match(/\b(hud|holo\w*|effects)\b.*\b(on|off|enable|disable)\b/);
    if (hud) {
        const on = hud[2] === "on" || hud[2] === "enable";
        return { reply: `HUD effects ${on ? "enabled" : "disabled"}.`, settings: { hud: on } };
    }
    const voice = t.match(/\b(voice|speech|talk)\b.*\b(on|off|enable|disable)\b/);
    if (voice) {
        const on = voice[2] === "on" || voice[2] === "enable";
        return { reply: on ? "Voice responses on. I'll read my answers aloud." : "Voice responses off.", settings: { voice: on } };
    }

    // Explicit navigation ("open skills", "go to the roadmap") always wins over questions
    if (/^(go( to)?|open|take me( to)?|navigate( to)?|jump to|switch to)\b/.test(t)) {
        const target = findPage(t);
        if (target) return { reply: `Opening ${target.label}.`, navigate: target.href };
    }

    // Add application
    if (/\b(add|new|track|save|create)\b.*\b(application|job|role|position|internship)\b/.test(t)) {
        const m = raw.match(/\bat\s+(.+?)(?:\s+(?:for|as)\s+(?:an?\s+)?(.+?))?[.?!]*$/i);
        const params = new URLSearchParams({ new: "1" });
        if (m?.[1]) params.set("company", m[1].trim());
        if (m?.[2]) params.set("title", m[2].trim());
        return {
            reply: m?.[1]
                ? `Opening a new application for ${m[1].trim()}${m[2] ? ` (${m[2].trim()})` : ""}. Review the details and save. Nothing is added until you confirm.`
                : "Opening a new application form. Tip: say “add application at Google for SWE Intern” to pre-fill it.",
            navigate: `/applications?${params.toString()}`,
        };
    }

    // Status of a specific application
    const app = findApplication(data, t);
    if (app && /\b(status|where|update|how is|how's|follow|remind)\b/.test(t)) {
        if (/\b(follow|remind)\b/.test(t)) {
            return {
                reply: `${app.company} is currently “${app.status}”. ${app.followUpDate ? `A follow-up is already set for ${app.followUpDate}.` : "To get a reminder, set a follow-up date on it in the tracker. It will appear on your dashboard when it's due."}`,
                links: [{ label: "Open tracker", href: "/applications" }],
            };
        }
        const last = app.statusHistory[app.statusHistory.length - 1];
        const days = Math.floor((now - last.at) / 86_400_000);
        return {
            reply: `${app.title} at ${app.company}: “${app.status}”, last updated ${days === 0 ? "today" : `${plural(days, "day")} ago`}. ${app.statusHistory.length > 1 ? `History: ${app.statusHistory.map((h) => h.status).join(" → ")}.` : ""}`,
            links: [{ label: "Open tracker", href: "/applications" }],
        };
    }

    // Counts
    if (/\b(how many|count|number of|total)\b/.test(t)) {
        const s = applicationStats(data.applications);
        const table: [RegExp, string][] = [
            [/pending/, `${plural(s.pending, "application")} ${s.pending === 1 ? "is" : "are"} marked Pending.`],
            [/interview/, `${plural(s.interviews, "application")} reached the interview stage.`],
            [/offer/, `You've received ${plural(s.offers, "offer")}${s.accepted ? ` and accepted ${s.accepted}` : ""}.`],
            [/reject/, `${plural(s.rejected, "application")} ended in rejection. That's part of every search.`],
            [/review/, `${plural(s.underReview, "application")} ${s.underReview === 1 ? "is" : "are"} under review.`],
            [/draft/, `${plural(s.counts.Draft, "draft")} not yet submitted.`],
            [/submit|sent|applied/, `You've submitted ${plural(s.submitted, "application")}.`],
            [/resume/, `You have ${plural(data.resumes.length, "resume")} stored.`],
            [/skill/, `You've recorded ${plural(data.skills.filter((x) => x.status === "have").length, "skill")}, with ${data.skills.filter((x) => x.status === "learning").length} in progress.`],
            [/question|practic/, `You've practiced ${plural(interviewStats(data).practicedCount, "different question")}.`],
            [/application|job/, `You're tracking ${plural(s.total, "application")}: ${s.submitted} submitted, ${s.counts.Draft} draft.`],
        ];
        const hit = table.find(([re]) => re.test(t));
        if (hit) return { reply: hit[1], links: [{ label: "Open tracker", href: "/applications" }] };
    }

    // Level / XP
    if (/\b(level|xp|experience points|rank)\b/.test(t)) {
        const xp = xpBreakdown(data);
        const lv = levelInfo(xp.total);
        const top = xp.parts.filter((p) => p.xp > 0).sort((a, b) => b.xp - a.xp).slice(0, 2).map((p) => p.label.toLowerCase());
        return { reply: `Level ${lv.level}, ${lv.title}: ${lv.xp} XP, ${lv.levelSize - lv.intoLevel} XP to the next level.${top.length ? ` Most of it comes from ${top.join(" and ")}.` : " Complete real steps (applications, resumes, practice) to earn XP."}` };
    }

    // Briefing / focus
    if (/\b(focus|next|what should i|priorit|brief|status report|summary|to do|todo|plan for (today|this week))\b/.test(t)) {
        return { reply: briefing(data, now), links: [{ label: "Open dashboard", href: "/dashboard" }] };
    }

    // Readiness / progress
    if (/\b(readiness|progress|how am i doing|on track|ready)\b/.test(t)) {
        const stages = roadmap(data);
        const done = stages.filter((s) => s.done).length;
        const next = stages.find((s) => !s.done);
        return {
            reply: `Readiness is ${readiness(stages)}%. ${done} of 10 roadmap stages complete.${next ? ` Next: ${next.title}. ${next.detail}` : " Every stage is done. Outstanding."}`,
            links: [{ label: "View roadmap", href: "/roadmap" }],
        };
    }

    // Project recommendation
    if (/\b(project|build|portfolio)\b/.test(t) && !/\b(open|go)\b/.test(t)) {
        const top = recommendProjects(data).slice(0, 2);
        if (!top.length) return { reply: "Set a target role and I'll recommend projects.", links: [{ label: "Set up profile", href: "/onboarding" }] };
        return {
            reply: `Top pick: “${top[0].project.title}” (${top[0].project.level}, ~${top[0].project.weeks} weeks). ${top[0].project.why}${top[1] ? `\nRunner-up: “${top[1].project.title}”.` : ""}`,
            links: [{ label: "Open Project Lab", href: "/projects" }],
        };
    }

    // Skill gap
    if (/\b(missing|gap|need to learn|should i learn|what to learn|skills)\b/.test(t)) {
        const gap = skillGap(data);
        if (!gap.role) return { reply: "Set a target role first and I can compare it with your skills.", links: [{ label: "Set up profile", href: "/onboarding" }] };
        if (!gap.missingCore.length) return { reply: `You cover every core skill for ${gap.role}.${gap.missingBonus.length ? ` Bonus skills to consider: ${gap.missingBonus.map((s) => s.name).join(", ")}.` : ""}`, links: [{ label: "Skills", href: "/skills" }] };
        const first = gap.missingCore[0];
        return {
            reply: `For ${gap.role} you cover ${gap.coverage}% of core skills. Missing: ${gap.missingCore.map((s) => s.name).join(", ")}. Start with ${first.name}; a good project is: ${first.project}.`,
            links: [{ label: "Open learning plan", href: "/skills" }],
        };
    }

    // Quiz
    if (/\b(quiz|ask me|interview question|practice question|test me)\b/.test(t)) {
        const done = new Set(data.sessions.map((s) => s.questionId));
        const role = data.profile?.targetRole;
        const pool = QUESTION_BANK.filter((q) => !done.has(q.id) && (!q.role || q.role === role));
        const list = pool.length ? pool : QUESTION_BANK;
        const q = list[Math.floor(now / 1000) % list.length];
        return { reply: `${q.category} question: “${q.text}”\nHint: ${q.hint}`, links: [{ label: "Practice it with feedback", href: "/interview" }] };
    }

    // Reflection
    if (/\b(quote|reflect|stoic|motivat|inspire|encourage)\b/.test(t)) {
        const r = reflectionForDay(now);
        return { reply: `${r.kind === "quote" ? `“${r.text}”` : r.text} (${citation(r)})\n${r.application}`, links: [{ label: "Reflections", href: "/reflections" }] };
    }

    // Navigation (explicit verbs, or a bare page name)
    const page = findPage(t);
    if (page && (/\b(go|open|show|take me|navigate|view|see)\b/.test(t) || t.split(/\s+/).length <= 3)) {
        return { reply: `Opening ${page.label}.`, navigate: page.href };
    }

    return {
        reply: "I can't handle that one yet. I understand a fixed set of commands about your saved data. Open-ended conversation arrives when Forger's AI mentor launches. Type “help” to see what I can do.",
    };
}
