// Pure state transitions. Every user action flows through here, which is how
// activity history, stats and roadmap progress stay in sync automatically:
// they're all derived from this one state object.

import type {
    Activity,
    ActivityType,
    AppData,
    Application,
    ApplicationInput,
    ApplicationStatus,
    PracticeSession,
    Profile,
    Resume,
    ResumeAnalysis,
    Settings,
    Skill,
    SkillLevel,
    WeeklyGoals,
} from "../types";

export const MAX_ACTIVITY = 500;

export function createInitialData(): AppData {
    return {
        version: 1,
        profile: null,
        applications: [],
        resumes: [],
        skills: [],
        sessions: [],
        interviewChecklist: [],
        guidesRead: [],
        weeklyGoals: { applications: 3, questions: 5, learning: 1 },
        activity: [],
        seenAchievements: [],
        dismissedSuggestions: [],
        reflectionNotes: [],
        seenLevel: 0,
        projects: [],
        settings: { showTips: true, reduceMotion: false, theme: "dark", showReflections: true, hud: true, voice: false, sounds: false },
    };
}

/** Every action carries a timestamp and a fresh id so the reducer stays pure. */
export type Meta = { now: number; id: string };

export type Action =
    | { type: "data/hydrate"; data: AppData }
    | { type: "data/import"; data: AppData }
    | { type: "data/reset" }
    | { type: "profile/save"; profile: Omit<Profile, "updatedAt"> }
    | { type: "application/add"; input: ApplicationInput }
    | { type: "application/update"; id: string; input: ApplicationInput }
    | { type: "application/setStatus"; id: string; status: ApplicationStatus }
    | { type: "application/delete"; id: string }
    | { type: "resume/add"; resume: Omit<Resume, "uploadedAt" | "updatedAt" | "analyses"> }
    | { type: "resume/rename"; id: string; name: string }
    | { type: "resume/replaceFile"; id: string; fileName: string; mimeType: string; size: number; text: string | null }
    | { type: "resume/setText"; id: string; text: string }
    | { type: "resume/delete"; id: string }
    | { type: "resume/addAnalysis"; id: string; analysis: Omit<ResumeAnalysis, "id" | "at"> }
    | { type: "skill/add"; name: string; level: SkillLevel; status: Skill["status"] }
    | { type: "skill/update"; id: string; level: SkillLevel }
    | { type: "skill/complete"; id: string }
    | { type: "skill/delete"; id: string }
    | { type: "interview/saveSession"; session: Omit<PracticeSession, "id" | "at"> }
    | { type: "interview/toggleChecklist"; itemId: string }
    | { type: "guide/toggleRead"; guideId: string; title: string }
    | { type: "goals/set"; goals: WeeklyGoals }
    | { type: "achievements/markSeen"; achievements: { id: string; title: string }[] }
    | { type: "settings/update"; settings: Partial<Settings> }
    | { type: "suggestion/dismiss"; id: string }
    | { type: "reflection/addNote"; reflectionId: string; text: string }
    | { type: "reflection/deleteNote"; id: string }
    | { type: "level/markSeen"; level: number; title: string }
    | { type: "project/start"; projectId: string; title: string }
    | { type: "project/toggleMilestone"; projectId: string; index: number; total: number; title: string }
    | { type: "project/setLink"; projectId: string; link: string }
    | { type: "project/remove"; projectId: string };

export type MetaAction = Action & { meta: Meta };

function log(state: AppData, meta: Meta, type: ActivityType, message: string, href?: string): AppData {
    const entry: Activity = { id: meta.id, at: meta.now, type, message, href };
    return { ...state, activity: [entry, ...state.activity].slice(0, MAX_ACTIVITY) };
}

function mapApp(state: AppData, id: string, fn: (a: Application) => Application): AppData {
    return { ...state, applications: state.applications.map((a) => (a.id === id ? fn(a) : a)) };
}

function mapResume(state: AppData, id: string, fn: (r: Resume) => Resume): AppData {
    return { ...state, resumes: state.resumes.map((r) => (r.id === id ? fn(r) : r)) };
}

export function reducer(state: AppData, action: MetaAction): AppData {
    const { meta } = action;

    switch (action.type) {
        case "data/hydrate":
        case "data/import":
            return action.data;

        case "data/reset":
            return { ...createInitialData(), settings: state.settings };

        case "profile/save": {
            const isNew = state.profile === null;
            const next = { ...state, profile: { ...action.profile, updatedAt: meta.now } };
            return log(next, meta, "profile", isNew ? "Created your career profile" : "Updated your profile", "/profile");
        }

        case "application/add": {
            const app: Application = {
                ...action.input,
                id: meta.id,
                createdAt: meta.now,
                updatedAt: meta.now,
                statusHistory: [{ status: action.input.status, at: meta.now }],
            };
            const next = { ...state, applications: [app, ...state.applications] };
            return log(next, meta, "application", `Added ${app.title} at ${app.company} (${app.status})`, "/applications");
        }

        case "application/update": {
            const existing = state.applications.find((a) => a.id === action.id);
            if (!existing) return state;
            const statusChanged = existing.status !== action.input.status;
            const next = mapApp(state, action.id, (a) => ({
                ...a,
                ...action.input,
                updatedAt: meta.now,
                statusHistory: statusChanged
                    ? [...a.statusHistory, { status: action.input.status, at: meta.now }]
                    : a.statusHistory,
            }));
            return statusChanged
                ? log(next, meta, "status", `${action.input.company}: ${existing.status} → ${action.input.status}`, "/applications")
                : log(next, meta, "application", `Edited ${action.input.title} at ${action.input.company}`, "/applications");
        }

        case "application/setStatus": {
            const existing = state.applications.find((a) => a.id === action.id);
            if (!existing || existing.status === action.status) return state;
            const next = mapApp(state, action.id, (a) => ({
                ...a,
                status: action.status,
                // Moving out of Draft for the first time sets an applied date if none was entered
                appliedDate:
                    a.appliedDate || a.status !== "Draft" ? a.appliedDate : new Date(meta.now).toISOString().slice(0, 10),
                updatedAt: meta.now,
                statusHistory: [...a.statusHistory, { status: action.status, at: meta.now }],
            }));
            return log(next, meta, "status", `${existing.company}: ${existing.status} → ${action.status}`, "/applications");
        }

        case "application/delete": {
            const existing = state.applications.find((a) => a.id === action.id);
            if (!existing) return state;
            const next = { ...state, applications: state.applications.filter((a) => a.id !== action.id) };
            return log(next, meta, "application", `Deleted ${existing.title} at ${existing.company}`);
        }

        case "resume/add": {
            const resume: Resume = { ...action.resume, uploadedAt: meta.now, updatedAt: meta.now, analyses: [] };
            const next = { ...state, resumes: [resume, ...state.resumes] };
            return log(next, meta, "resume", `Uploaded resume “${resume.name}”`, "/resumes");
        }

        case "resume/rename": {
            const next = mapResume(state, action.id, (r) => ({ ...r, name: action.name, updatedAt: meta.now }));
            return log(next, meta, "resume", `Renamed a resume to “${action.name}”`, "/resumes");
        }

        case "resume/replaceFile": {
            const r = state.resumes.find((x) => x.id === action.id);
            if (!r) return state;
            const next = mapResume(state, action.id, (x) => ({
                ...x,
                fileName: action.fileName,
                mimeType: action.mimeType,
                size: action.size,
                text: action.text ?? x.text,
                updatedAt: meta.now,
            }));
            return log(next, meta, "resume", `Uploaded a new version of “${r.name}”`, "/resumes");
        }

        case "resume/setText":
            return mapResume(state, action.id, (r) => ({ ...r, text: action.text, updatedAt: meta.now }));

        case "resume/delete": {
            const r = state.resumes.find((x) => x.id === action.id);
            if (!r) return state;
            const next = {
                ...state,
                resumes: state.resumes.filter((x) => x.id !== action.id),
                // Detach from any applications that referenced it
                applications: state.applications.map((a) => (a.resumeId === action.id ? { ...a, resumeId: null } : a)),
            };
            return log(next, meta, "resume", `Deleted resume “${r.name}”`);
        }

        case "resume/addAnalysis": {
            const r = state.resumes.find((x) => x.id === action.id);
            if (!r) return state;
            const analysis: ResumeAnalysis = { ...action.analysis, id: meta.id, at: meta.now };
            const next = mapResume(state, action.id, (x) => ({ ...x, analyses: [analysis, ...x.analyses] }));
            return log(next, meta, "analysis", `Analyzed “${r.name}” vs ${analysis.jobLabel}: ${analysis.matchScore}% match`, "/resumes");
        }

        case "skill/add": {
            const name = action.name.trim();
            if (state.skills.some((s) => s.name.toLowerCase() === name.toLowerCase())) return state;
            const skill: Skill = { id: meta.id, name, level: action.level, status: action.status, addedAt: meta.now, completedAt: null };
            const next = { ...state, skills: [...state.skills, skill] };
            return log(
                next, meta, action.status === "learning" ? "learning" : "skill",
                action.status === "learning" ? `Started learning ${name}` : `Added skill ${name} (${action.level})`,
                "/skills"
            );
        }

        case "skill/update":
            return { ...state, skills: state.skills.map((s) => (s.id === action.id ? { ...s, level: action.level } : s)) };

        case "skill/complete": {
            const s = state.skills.find((x) => x.id === action.id);
            if (!s || s.status === "have") return state;
            const next = {
                ...state,
                skills: state.skills.map((x) =>
                    x.id === action.id ? { ...x, status: "have" as const, completedAt: meta.now } : x
                ),
            };
            return log(next, meta, "learning", `Completed learning ${s.name} 🎉`, "/skills");
        }

        case "skill/delete": {
            const s = state.skills.find((x) => x.id === action.id);
            if (!s) return state;
            const next = { ...state, skills: state.skills.filter((x) => x.id !== action.id) };
            return log(next, meta, "skill", `Removed skill ${s.name}`);
        }

        case "interview/saveSession": {
            const session: PracticeSession = { ...action.session, id: meta.id, at: meta.now };
            const next = { ...state, sessions: [session, ...state.sessions] };
            return log(next, meta, "interview", `Practiced an interview question (self-rated ${session.rating}/5)`, "/interview");
        }

        case "interview/toggleChecklist": {
            const has = state.interviewChecklist.includes(action.itemId);
            return {
                ...state,
                interviewChecklist: has
                    ? state.interviewChecklist.filter((i) => i !== action.itemId)
                    : [...state.interviewChecklist, action.itemId],
            };
        }

        case "guide/toggleRead": {
            const has = state.guidesRead.includes(action.guideId);
            const next = {
                ...state,
                guidesRead: has ? state.guidesRead.filter((g) => g !== action.guideId) : [...state.guidesRead, action.guideId],
            };
            return has ? next : log(next, meta, "learning", `Read the guide “${action.title}”`, "/career-center");
        }

        case "goals/set":
            return { ...state, weeklyGoals: action.goals };

        case "achievements/markSeen": {
            const ids = action.achievements.map((a) => a.id);
            const next = { ...state, seenAchievements: [...new Set([...state.seenAchievements, ...ids])] };
            return action.achievements.reduce(
                (s, a, i) => log(s, { now: meta.now, id: `${meta.id}-${i}` }, "milestone", `Unlocked achievement: ${a.title}`, "/dashboard#achievements"),
                next
            );
        }

        case "settings/update":
            return { ...state, settings: { ...state.settings, ...action.settings } };

        case "suggestion/dismiss":
            return { ...state, dismissedSuggestions: [...new Set([...state.dismissedSuggestions, action.id])] };

        case "reflection/addNote": {
            const text = action.text.trim();
            if (!text) return state;
            return {
                ...state,
                reflectionNotes: [{ id: meta.id, at: meta.now, reflectionId: action.reflectionId, text }, ...state.reflectionNotes],
            };
        }

        case "project/start": {
            if (state.projects.some((p) => p.projectId === action.projectId)) return state;
            const next = { ...state, projects: [...state.projects, { projectId: action.projectId, status: "building" as const, milestonesDone: [], startedAt: meta.now, completedAt: null, link: "" }] };
            return log(next, meta, "learning", `Started project “${action.title}”`, "/projects");
        }

        case "project/toggleMilestone": {
            const cur = state.projects.find((p) => p.projectId === action.projectId);
            if (!cur) return state;
            const has = cur.milestonesDone.includes(action.index);
            const milestonesDone = has ? cur.milestonesDone.filter((i) => i !== action.index) : [...cur.milestonesDone, action.index];
            const done = milestonesDone.length >= action.total;
            const updated = { ...cur, milestonesDone, status: done ? ("done" as const) : ("building" as const), completedAt: done ? cur.completedAt ?? meta.now : null };
            const next = { ...state, projects: state.projects.map((p) => (p.projectId === action.projectId ? updated : p)) };
            return done && cur.status !== "done" ? log(next, meta, "learning", `Completed project “${action.title}” 🎉`, "/projects") : next;
        }

        case "project/setLink":
            return { ...state, projects: state.projects.map((p) => (p.projectId === action.projectId ? { ...p, link: action.link } : p)) };

        case "project/remove":
            return { ...state, projects: state.projects.filter((p) => p.projectId !== action.projectId) };

        case "level/markSeen": {
            if (action.level <= state.seenLevel) return state;
            return log({ ...state, seenLevel: action.level }, meta, "milestone", `Reached level ${action.level}: ${action.title}`, "/dashboard");
        }

        case "reflection/deleteNote":
            return { ...state, reflectionNotes: state.reflectionNotes.filter((n) => n.id !== action.id) };
    }
}
