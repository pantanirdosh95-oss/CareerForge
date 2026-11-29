// Local development persistence.
//  - App data (JSON) lives in localStorage.
//  - Resume files (binary) live in IndexedDB, which handles larger blobs.
// Both stay in this browser only. In production this layer is replaced by the
// FastAPI + PostgreSQL backend with authenticated, per-user storage.

import type { AppData, Profile } from "../types";
import { createInitialData } from "./reducer";

const STORAGE_KEY = "careerforge:data:v1";

/** Fields added after the first release; older saved profiles get these defaults. */
export const PROFILE_DEFAULTS: Omit<Profile, "name" | "university" | "major" | "graduationDate" | "experienceLevel" | "targetRole" | "interests" | "linkedin" | "github" | "updatedAt"> = {
    educationLevel: "Undergraduate student",
    concentration: "",
    industries: [],
    targetCompanies: [],
    locations: [],
    workModes: [],
    opportunityTypes: [],
    shortTermGoal: "",
    longTermGoal: "",
};

/** Fills in any fields missing from older/partial saves so the app never crashes on load. */
export function normalizeData(raw: unknown): AppData | null {
    if (!raw || typeof raw !== "object") return null;
    const r = raw as Partial<AppData>;
    if (r.version !== 1) return null;
    const base = createInitialData();
    const arr = <T,>(v: T[] | undefined, fallback: T[]) => (Array.isArray(v) ? v : fallback);
    return {
        ...base,
        profile: r.profile ? { ...PROFILE_DEFAULTS, ...r.profile } : null,
        applications: arr(r.applications, []),
        resumes: arr(r.resumes, []),
        skills: arr(r.skills, []),
        sessions: arr(r.sessions, []),
        interviewChecklist: arr(r.interviewChecklist, []),
        guidesRead: arr(r.guidesRead, []),
        activity: arr(r.activity, []),
        seenAchievements: arr(r.seenAchievements, []),
        dismissedSuggestions: arr(r.dismissedSuggestions, []),
        reflectionNotes: arr(r.reflectionNotes, []),
        seenLevel: typeof r.seenLevel === "number" ? r.seenLevel : 0,
        projects: arr(r.projects, []),
        weeklyGoals: { ...base.weeklyGoals, ...(r.weeklyGoals ?? {}) },
        settings: { ...base.settings, ...(r.settings ?? {}) },
    };
}

export function loadData(): AppData {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return createInitialData();
        return normalizeData(JSON.parse(raw)) ?? createInitialData();
    } catch {
        return createInitialData();
    }
}

export function saveData(data: AppData): boolean {
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        return true;
    } catch {
        return false; // storage full or blocked (e.g. private mode)
    }
}

// ---------- IndexedDB file store ----------

const DB_NAME = "careerforge-files";
const STORE = "resumes";

function openDb(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = () => req.result.createObjectStore(STORE);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    });
}

async function withStore<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
    const db = await openDb();
    return new Promise<T>((resolve, reject) => {
        const tx = db.transaction(STORE, mode);
        const req = fn(tx.objectStore(STORE));
        tx.oncomplete = () => {
            db.close();
            resolve(req.result);
        };
        tx.onerror = () => {
            db.close();
            reject(tx.error);
        };
    });
}

export const fileStore = {
    put: (id: string, file: Blob) => withStore("readwrite", (s) => s.put(file, id)).then(() => undefined),
    get: (id: string) => withStore<Blob | undefined>("readonly", (s) => s.get(id)),
    delete: (id: string) => withStore("readwrite", (s) => s.delete(id)).then(() => undefined),
    clear: () => withStore("readwrite", (s) => s.clear()).then(() => undefined),
};
