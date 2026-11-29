// Derived data. Nothing here is stored: every number on screen is recalculated
// from the user's real data, so it can never drift out of sync.

import { GUIDES, type Guide } from "./content/guides";
import { INTERVIEW_CHECKLIST, INTERVIEW_PRACTICE_TARGET, QUESTION_BANK } from "./content/interview";
import { PROJECTS, type ProjectIdea } from "./content/projects";
import { ROLE_SKILLS, findSkillDef, type RoleSkill } from "./content/skills";
import type { AppData, Application, ApplicationStatus, Profile, ResumeAnalysis } from "./types";

const DAY = 86_400_000;

// ---------- Applications ----------

export function everReached(app: Application, statuses: ApplicationStatus[]) {
    return app.statusHistory.some((h) => statuses.includes(h.status)) || statuses.includes(app.status);
}

/** When the application left Draft (or was created as non-draft). */
export function submittedAt(app: Application): number | null {
    return app.statusHistory.find((h) => h.status !== "Draft")?.at ?? null;
}

export function statusCounts(apps: Application[]): Record<ApplicationStatus, number> {
    const counts = {
        Draft: 0, Applied: 0, Pending: 0, "Under Review": 0, Interview: 0, Offer: 0, Accepted: 0, Rejected: 0,
    } satisfies Record<ApplicationStatus, number>;
    for (const a of apps) counts[a.status]++;
    return counts;
}

export function applicationStats(apps: Application[]) {
    const counts = statusCounts(apps);
    return {
        total: apps.length,
        submitted: apps.filter((a) => a.status !== "Draft").length,
        pending: counts.Pending,
        underReview: counts["Under Review"],
        interviews: apps.filter((a) => everReached(a, ["Interview"])).length,
        rejected: counts.Rejected,
        offers: apps.filter((a) => everReached(a, ["Offer", "Accepted"])).length,
        accepted: counts.Accepted,
        counts,
    };
}

// ---------- Resumes ----------

export function allAnalyses(data: AppData): (ResumeAnalysis & { resumeName: string })[] {
    return data.resumes
        .flatMap((r) => r.analyses.map((a) => ({ ...a, resumeName: r.name })))
        .sort((a, b) => b.at - a.at);
}

export function resumeStats(data: AppData) {
    const analyses = allAnalyses(data);
    return {
        uploaded: data.resumes.length,
        analyzed: data.resumes.filter((r) => r.analyses.length > 0).length,
        latestMatch: analyses[0]?.matchScore ?? null,
        bestMatch: analyses.length ? Math.max(...analyses.map((a) => a.matchScore)) : null,
        latestAts: analyses[0]?.atsScore ?? null,
        analyses,
    };
}

// ---------- Skills ----------

export type SkillGap = {
    role: string | null;
    required: (RoleSkill & { have: boolean; learning: boolean })[];
    missingCore: RoleSkill[];
    missingBonus: RoleSkill[];
    coverage: number; // 0-100 of core skills covered
};

function sameSkill(a: string, b: string) {
    const ca = findSkillDef(a)?.name ?? a;
    const cb = findSkillDef(b)?.name ?? b;
    return ca.toLowerCase() === cb.toLowerCase();
}

export function skillGap(data: AppData, roleOverride?: string): SkillGap {
    const role = roleOverride ?? data.profile?.targetRole ?? null;
    const reqs = role ? ROLE_SKILLS[role] ?? [] : [];
    const have = data.skills.filter((s) => s.status === "have");
    const learning = data.skills.filter((s) => s.status === "learning");
    const required = reqs.map((r) => ({
        ...r,
        have: have.some((s) => sameSkill(s.name, r.name)),
        learning: learning.some((s) => sameSkill(s.name, r.name)),
    }));
    const core = required.filter((r) => r.priority === "core");
    return {
        role,
        required,
        missingCore: required.filter((r) => r.priority === "core" && !r.have),
        missingBonus: required.filter((r) => r.priority === "bonus" && !r.have),
        coverage: core.length ? Math.round((core.filter((r) => r.have).length / core.length) * 100) : 0,
    };
}

export function skillStats(data: AppData) {
    const gap = skillGap(data);
    return {
        identified: data.skills.filter((s) => s.status === "have").length,
        learning: data.skills.filter((s) => s.status === "learning").length,
        completed: data.skills.filter((s) => s.completedAt !== null).length,
        needsImprovement: gap.missingCore.length,
        coverage: gap.coverage,
        gap,
    };
}

// ---------- Interview ----------

export function interviewStats(data: AppData) {
    const practicedIds = new Set(data.sessions.map((s) => s.questionId));
    const practiced = QUESTION_BANK.filter((q) => practicedIds.has(q.id));
    const checklistDone = INTERVIEW_CHECKLIST.filter((c) => data.interviewChecklist.includes(c.id)).length;
    // 70% from practicing questions (up to the target), 30% from the prep checklist
    const progress = Math.round(
        (Math.min(practiced.length, INTERVIEW_PRACTICE_TARGET) / INTERVIEW_PRACTICE_TARGET) * 70 +
            (checklistDone / INTERVIEW_CHECKLIST.length) * 30
    );
    const ratings = data.sessions.map((s) => s.rating);
    return {
        sessions: data.sessions.length,
        practicedCount: practiced.length,
        behavioral: practiced.filter((q) => q.category === "Behavioral").length,
        technical: practiced.filter((q) => q.category === "Technical").length,
        roleSpecific: practiced.filter((q) => q.category === "Role-specific").length,
        checklistDone,
        checklistTotal: INTERVIEW_CHECKLIST.length,
        avgRating: ratings.length ? Math.round((ratings.reduce((a, b) => a + b, 0) / ratings.length) * 10) / 10 : null,
        progress,
        practicedIds,
    };
}

// ---------- Roadmap ----------

export type RoadmapStage = {
    id: string;
    step: number;
    title: string;
    description: string;
    progress: number; // 0..1
    done: boolean;
    detail: string; // what counts, in plain words
    href: string;
    cta: string;
    color: SectionColor;
};

export type SectionColor = "azure" | "sky" | "rose" | "emerald" | "amber" | "teal" | "gold";

export function profileCompleteness(profile: Profile | null): number {
    if (!profile) return 0;
    const fields = [profile.name, profile.major, profile.graduationDate, profile.targetRole, profile.university];
    const filled = fields.filter((f) => f.trim().length > 0).length + (profile.interests.length > 0 ? 1 : 0);
    return filled / (fields.length + 1);
}

export function roadmap(data: AppData): RoadmapStage[] {
    const apps = applicationStats(data.applications);
    const res = resumeStats(data);
    const skills = skillStats(data);
    const interview = interviewStats(data);
    const tracked = data.applications.filter((a) =>
        ["Under Review", "Interview", "Offer", "Accepted", "Rejected"].includes(a.status)
    ).length;
    const ratio = (n: number, target: number) => Math.min(1, n / target);

    const stages: Omit<RoadmapStage, "done" | "step">[] = [
        {
            id: "profile", title: "Complete your profile", color: "azure",
            description: "Tell us your major, graduation date and target role so guidance fits you.",
            progress: profileCompleteness(data.profile),
            detail: "Fill in name, university, major, graduation date, target role and at least one interest.",
            href: "/profile", cta: "Edit profile",
        },
        {
            id: "resume", title: "Build or upload your resume", color: "rose",
            description: "Add your current resume so you can analyze and attach it.",
            progress: ratio(res.uploaded, 1),
            detail: "Upload at least one resume.",
            href: "/resumes", cta: "Upload resume",
        },
        {
            id: "analyze", title: "Analyze your resume", color: "rose",
            description: "Compare your resume against a real job description.",
            progress: ratio(res.analyzed, 1),
            detail: "Run at least one resume analysis.",
            href: "/resumes", cta: "Analyze",
        },
        {
            id: "gaps", title: "Identify missing skills", color: "emerald",
            description: "Record your skills and see what your target role still needs.",
            progress: data.profile?.targetRole ? ratio(skills.identified, 3) : 0,
            detail: "Set a target role and record at least 3 skills you have.",
            href: "/skills", cta: "Map skills",
        },
        {
            id: "improve", title: "Improve your qualifications", color: "emerald",
            description: "Learn a missing skill through a focused project.",
            progress: skills.completed > 0 || data.projects.some((p) => p.status === "done") ? 1 : skills.learning > 0 || data.projects.length > 0 ? 0.5 : 0,
            detail: "Start learning a skill or a portfolio project (50%), then complete one (100%).",
            href: "/projects", cta: "Pick a project",
        },
        {
            id: "discover", title: "Discover internships & jobs", color: "sky",
            description: "Save roles you're interested in to your tracker.",
            progress: ratio(apps.total, 3),
            detail: "Save 3 roles to your tracker (drafts count).",
            href: "/applications", cta: "Add a role",
        },
        {
            id: "submit", title: "Submit applications", color: "sky",
            description: "Send tailored applications to roles that fit.",
            progress: ratio(apps.submitted, 3),
            detail: "Submit 3 applications (any status except Draft).",
            href: "/applications", cta: "Track applications",
        },
        {
            id: "prepare", title: "Prepare for interviews", color: "amber",
            description: "Practice questions and work through the prep checklist.",
            progress: interview.progress / 100,
            detail: `Practice ${INTERVIEW_PRACTICE_TARGET} questions (70%) and finish the prep checklist (30%).`,
            href: "/interview", cta: "Practice",
        },
        {
            id: "outcomes", title: "Track application outcomes", color: "teal",
            description: "Keep statuses up to date as you hear back.",
            progress: ratio(tracked, 1),
            detail: "Move an application to Under Review, Interview, Offer, Accepted or Rejected.",
            href: "/applications", cta: "Update statuses",
        },
        {
            id: "secure", title: "Secure your next opportunity", color: "gold",
            description: "Receive and accept an offer. This is the finish line!",
            progress: apps.accepted > 0 ? 1 : apps.offers > 0 ? 0.75 : 0,
            detail: "Receive an offer (75%) and mark one Accepted (100%).",
            href: "/applications", cta: "View offers",
        },
    ];

    return stages.map((s, i) => ({ ...s, step: i + 1, done: s.progress >= 1 }));
}

/** Overall readiness = average progress across the 10 roadmap stages. */
export function readiness(stages: RoadmapStage[]) {
    return Math.round((stages.reduce((sum, s) => sum + s.progress, 0) / stages.length) * 100);
}

// ---------- Achievements ----------

/** `icon` is the name of an icon in the UI icon set. */
export type Achievement = { id: string; title: string; description: string; icon: string; unlocked: boolean };

export function achievements(data: AppData): Achievement[] {
    const apps = applicationStats(data.applications);
    const res = resumeStats(data);
    const skills = skillStats(data);
    const interview = interviewStats(data);
    const list: (Omit<Achievement, "unlocked"> & { test: boolean })[] = [];
    const add = (id: string, icon: string, title: string, description: string, test: boolean) =>
        list.push({ id, icon, title, description, test });

    add("profile", "user", "Ready, set, grow", "Completed your career profile", profileCompleteness(data.profile) >= 1);
    add("first-resume", "file", "Paper trail", "Uploaded your first resume", res.uploaded >= 1);
    add("first-analysis", "search", "Under the microscope", "Ran your first resume analysis", res.analyzed >= 1);
    add("strong-match", "target", "Bullseye", "Reached a 75%+ keyword match on an analysis", (res.bestMatch ?? 0) >= 75);
    add("first-application", "send", "Shot taken", "Submitted your first application", apps.submitted >= 1);
    add("five-applications", "briefcase", "Building momentum", "Submitted 5 applications", apps.submitted >= 5);
    add("first-interview", "mic", "You got noticed", "Received your first interview invitation", apps.interviews >= 1);
    add("first-skill", "sprout", "Level up", "Completed learning a new skill", skills.completed >= 1);
    add("first-project", "lightbulb", "Builder", "Completed a portfolio project", data.projects.some((p) => p.status === "done"));
    add("practice-5", "quote", "Practice makes progress", "Practiced 5 interview questions", interview.practicedCount >= 5);
    add("interview-ready", "lightbulb", "Interview ready", "Reached 100% interview preparation", interview.progress >= 100);
    add("first-offer", "trophy", "Offer in hand", "Received your first offer", apps.offers >= 1);
    add("accepted", "graduation", "Next chapter", "Accepted an offer", apps.accepted >= 1);

    return list.map(({ test, ...a }) => ({ ...a, unlocked: test }));
}

// ---------- Time-based ----------

export function startOfWeek(now: number) {
    const d = new Date(now);
    const day = (d.getDay() + 6) % 7; // Monday = 0
    d.setHours(0, 0, 0, 0);
    return d.getTime() - day * DAY;
}

export function weeklyProgress(data: AppData, now: number) {
    const from = startOfWeek(now);
    return {
        applications: data.applications.filter((a) => (submittedAt(a) ?? 0) >= from).length,
        questions: data.sessions.filter((s) => s.at >= from).length,
        learning: data.activity.filter((a) => a.type === "learning" && a.at >= from).length,
    };
}

/** Activity counts for each of the last `weeks` weeks, oldest first. */
export function weeklyActivity(data: AppData, now: number, weeks = 8) {
    const thisWeek = startOfWeek(now);
    return Array.from({ length: weeks }, (_, i) => {
        const from = thisWeek - (weeks - 1 - i) * 7 * DAY;
        const to = from + 7 * DAY;
        const count = data.activity.filter((a) => a.at >= from && a.at < to).length;
        return { from, count };
    });
}

export type Reminder = { app: Application; kind: "deadline" | "follow-up"; date: string; daysLeft: number };

function daysUntil(date: string, now: number) {
    const [y, m, d] = date.split("-").map(Number);
    const target = new Date(y, m - 1, d).getTime();
    const today = new Date(now);
    today.setHours(0, 0, 0, 0);
    return Math.round((target - today.getTime()) / DAY);
}

/** Deadlines and follow-ups that are overdue or due within `withinDays`. */
export function reminders(data: AppData, now: number, withinDays = 7): Reminder[] {
    const active = data.applications.filter((a) => !["Rejected", "Accepted"].includes(a.status));
    const out: Reminder[] = [];
    for (const app of active) {
        if (app.deadline && app.status === "Draft") {
            out.push({ app, kind: "deadline", date: app.deadline, daysLeft: daysUntil(app.deadline, now) });
        }
        if (app.followUpDate) {
            out.push({ app, kind: "follow-up", date: app.followUpDate, daysLeft: daysUntil(app.followUpDate, now) });
        }
    }
    return out.filter((r) => r.daysLeft <= withinDays).sort((a, b) => a.daysLeft - b.daysLeft);
}

// ---------- Career Center personalization ----------

function monthsUntil(yyyyMm: string, now: number) {
    const [y, m] = yyyyMm.split("-").map(Number);
    if (!y || !m) return null;
    const d = new Date(now);
    return (y - d.getFullYear()) * 12 + (m - 1 - d.getMonth());
}

/** Scores guides by how well they fit the profile; returns them best-first with reasons. */
export function personalizedGuides(profile: Profile | null, now: number): { guide: Guide; reasons: string[] }[] {
    const months = profile?.graduationDate ? monthsUntil(profile.graduationDate, now) : null;
    return GUIDES.map((guide) => {
        const reasons: string[] = [];
        if (profile && guide.forLevels?.includes(profile.experienceLevel)) reasons.push(`Fits “${profile.experienceLevel}”`);
        const interest = profile?.interests.find((i) => guide.forInterests?.includes(i));
        if (interest) reasons.push(`Matches your interest in ${interest}`);
        if (guide.nearGraduation && months !== null && months <= 9) {
            reasons.push(months < 0 ? "You've graduated" : `You graduate in ${months} month${months === 1 ? "" : "s"}`);
        }
        return { guide, reasons };
    }).sort((a, b) => b.reasons.length - a.reasons.length);
}

// ---------- Proactive suggestions ----------

export type Suggestion = {
    id: string; // stable, so a dismissal sticks
    title: string;
    body: string;
    href: string;
    cta: string;
    color: SectionColor;
    icon: string; // UI icon name
};

/**
 * Useful next steps inferred from real activity. Kept short and dismissible:
 * the goal is a helpful nudge, not pressure.
 */
export function suggestions(data: AppData, now: number, limit = 4): Suggestion[] {
    const out: Suggestion[] = [];
    const DAYS_14 = 14 * DAY;

    // 1. Interview stage → prepare
    for (const a of data.applications.filter((x) => x.status === "Interview")) {
        out.push({
            id: `prep-${a.id}`, color: "amber", icon: "mic",
            title: `Prepare for your ${a.company} interview`,
            body: "Practice a few behavioral and role-specific questions, and review the job description.",
            href: "/interview", cta: "Practice now",
        });
    }

    // 2. Deadline soon and no analysis against this job yet
    for (const a of data.applications.filter((x) => x.status === "Draft" && x.deadline)) {
        const left = daysUntil(a.deadline, now);
        const analyzed = data.resumes.some((r) => r.analyses.some((an) => an.applicationId === a.id));
        if (left >= 0 && left <= 10 && !analyzed && a.description.trim()) {
            out.push({
                id: `tailor-${a.id}-${a.deadline}`, color: "rose", icon: "target",
                title: `Tailor your resume for ${a.company}`,
                body: `The deadline is in ${left} day${left === 1 ? "" : "s"}. Compare your resume against the saved job description first.`,
                href: "/resumes", cta: "Analyze",
            });
        }
    }

    // 3. Waiting a while with no follow-up set
    for (const a of data.applications.filter((x) => ["Applied", "Pending", "Under Review"].includes(x.status) && !x.followUpDate)) {
        const last = a.statusHistory[a.statusHistory.length - 1]?.at ?? a.updatedAt;
        if (now - last > DAYS_14) {
            out.push({
                id: `follow-${a.id}-${last}`, color: "sky", icon: "bell",
                title: `Consider a follow-up with ${a.company}`,
                body: `No status change in ${Math.floor((now - last) / DAY)} days. A short, polite note is appropriate.`,
                href: "/applications", cta: "Open tracker",
            });
        }
    }

    // 4. Skills that keep showing up as missing across analyses
    const missingCounts = new Map<string, number>();
    for (const r of data.resumes) for (const an of r.analyses) for (const k of an.missingKeywords) missingCounts.set(k, (missingCounts.get(k) ?? 0) + 1);
    const recurring = [...missingCounts.entries()].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).map(([k]) => k);
    const known = new Set(data.skills.map((s) => (findSkillDef(s.name)?.name ?? s.name).toLowerCase()));
    const toLearn = recurring.filter((k) => !known.has(k.toLowerCase()));
    if (toLearn.length) {
        out.push({
            id: `recurring-${toLearn.slice(0, 3).join("-")}`, color: "emerald", icon: "sprout",
            title: `${toLearn.slice(0, 3).join(", ")} keep${toLearn.length === 1 ? "s" : ""} coming up`,
            body: "These appear as missing in more than one job you've analyzed. They may be worth adding to your learning plan.",
            href: "/skills", cta: "Plan learning",
        });
    }

    // 5. Target role set, missing core skills, nothing in progress
    const gap = skillGap(data);
    if (gap.role && gap.missingCore.length && !data.skills.some((s) => s.status === "learning")) {
        const next = gap.missingCore[0];
        out.push({
            id: `learn-${next.name}`, color: "emerald", icon: "book",
            title: `Start learning ${next.name}`,
            body: `It's a core skill for ${gap.role}. Suggested project: ${next.project}.`,
            href: "/skills", cta: "Start",
        });
    }

    // 6. Applying without a stored resume
    if (data.applications.some((a) => a.status !== "Draft") && data.resumes.length === 0) {
        out.push({
            id: "upload-resume", color: "rose", icon: "upload",
            title: "Add the resume you're sending out",
            body: "Store it here to attach it to applications and check it against job descriptions.",
            href: "/resumes", cta: "Upload",
        });
    }

    return out.filter((s) => !data.dismissedSuggestions.includes(s.id)).slice(0, limit);
}

// ---------- XP & levels ----------
// XP is computed from the CURRENT state (not the activity log), so deleting
// something removes its XP: progress can't be inflated by add/delete loops.

export const LEVEL_TITLES = ["Explorer", "Apprentice", "Builder", "Contender", "Specialist", "Professional", "Trailblazer", "Luminary"];

export function xpBreakdown(data: AppData) {
    const parts = [
        { label: "Profile complete", xp: profileCompleteness(data.profile) >= 1 ? 30 : 0 },
        { label: "Applications submitted", xp: data.applications.filter((a) => a.status !== "Draft").length * 10 },
        { label: "Roles saved", xp: data.applications.length * 5 },
        { label: "Status updates", xp: data.applications.reduce((n, a) => n + Math.max(0, a.statusHistory.length - 1), 0) * 15 },
        { label: "Resumes", xp: data.resumes.length * 15 },
        { label: "Analyses", xp: data.resumes.reduce((n, r) => n + r.analyses.length, 0) * 20 },
        { label: "Skills recorded", xp: data.skills.filter((s) => s.status === "have").length * 10 },
        { label: "Skills learned", xp: data.skills.filter((s) => s.completedAt).length * 25 },
        { label: "Practice sessions", xp: data.sessions.length * 20 },
        { label: "Prep checklist", xp: data.interviewChecklist.length * 5 },
        { label: "Guides read", xp: data.guidesRead.length * 10 },
        { label: "Journal entries", xp: data.reflectionNotes.length * 10 },
        { label: "Projects started", xp: data.projects.length * 10 },
        { label: "Projects completed", xp: data.projects.filter((p) => p.status === "done").length * 50 },
    ];
    return { parts, total: parts.reduce((s, p) => s + p.xp, 0) };
}

/** Level n needs 100 * n(n-1)/2 XP: 0, 100, 300, 600, 1000… */
export function levelInfo(xp: number) {
    let level = 1;
    while (100 * ((level + 1) * level) / 2 <= xp) level++;
    const floor = (100 * level * (level - 1)) / 2;
    const next = (100 * (level + 1) * level) / 2;
    return {
        level,
        title: LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)],
        xp,
        intoLevel: xp - floor,
        levelSize: next - floor,
        progress: Math.round(((xp - floor) / (next - floor)) * 100),
    };
}

/** A short spoken/typed status briefing built from real data. */
export function briefing(data: AppData, now: number): string {
    const name = data.profile?.name.split(" ")[0];
    const hour = new Date(now).getHours();
    const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
    const stages = roadmap(data);
    const score = readiness(stages);
    const apps = applicationStats(data.applications);
    const rem = reminders(data, now);
    const sug = suggestions(data, now, 1)[0];
    const parts = [`${greet}${name ? `, ${name}` : ""}.`, `Career readiness is at ${score} percent.`];
    if (apps.total) parts.push(`You're tracking ${apps.total} application${apps.total === 1 ? "" : "s"}${apps.interviews ? `, with ${apps.interviews} that reached interview` : ""}.`);
    if (rem.length) parts.push(`${rem.length} reminder${rem.length === 1 ? " needs" : "s need"} attention this week.`);
    if (sug) parts.push(`Recommended: ${sug.title.charAt(0).toLowerCase()}${sug.title.slice(1)}.`);
    else {
        const next = stages.find((s) => !s.done);
        parts.push(next ? `Next milestone: ${next.title.toLowerCase()}.` : "Every roadmap stage is complete.");
    }
    return parts.join(" ");
}

// ---------- Project recommendations ----------

export type ProjectRecommendation = { project: ProjectIdea; score: number; reasons: string[]; closes: string[] };

/**
 * Ranks portfolio projects for this user: projects that prove the core skills their
 * target role is missing come first, then role fit, then a level that suits their experience.
 */
export function recommendProjects(data: AppData, roleOverride?: string): ProjectRecommendation[] {
    const gap = skillGap(data, roleOverride);
    const role = gap.role;
    const missingCore = new Set(gap.missingCore.map((s) => s.name.toLowerCase()));
    const missingBonus = new Set(gap.missingBonus.map((s) => s.name.toLowerCase()));
    const have = new Set(data.skills.filter((s) => s.status === "have").map((s) => (findSkillDef(s.name)?.name ?? s.name).toLowerCase()));
    const level = data.profile?.experienceLevel ?? "No experience yet";
    const prefer = level === "No experience yet" ? "Beginner" : level === "1+ years full-time" ? "Advanced" : "Intermediate";

    return PROJECTS.map((project) => {
        const reasons: string[] = [];
        const closes = project.skills.filter((s) => missingCore.has(s.toLowerCase()) || missingBonus.has(s.toLowerCase()));
        const core = project.skills.filter((s) => missingCore.has(s.toLowerCase()));
        let score = core.length * 3 + (closes.length - core.length) * 1.5;
        if (core.length) reasons.push(`Proves ${core.slice(0, 3).join(", ")}, core for ${role}`);
        if (role && project.roles.includes(role)) { score += 2; reasons.push(`Built for ${role} roles`); }
        const builds = project.skills.filter((s) => have.has(s.toLowerCase()));
        if (builds.length) { score += 0.5; reasons.push(`Uses what you know: ${builds.slice(0, 2).join(", ")}`); }
        if (project.level === prefer) { score += 1; reasons.push(`${project.level} level fits your experience`); }
        return { project, score, reasons, closes };
    }).sort((a, b) => b.score - a.score);
}
