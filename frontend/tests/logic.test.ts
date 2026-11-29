import { describe, expect, it } from "vitest";
import { answerFeedback, compareKeywords, extractSkills, resumeStructureChecks, scoreChecks } from "../lib/analysis";
import { createInitialData, reducer, type Action } from "../lib/store/reducer";
import { PROFILE_DEFAULTS, normalizeData } from "../lib/store/storage";
import {
    achievements, applicationStats, interviewStats, readiness, reminders, roadmap, skillGap, weeklyProgress,
} from "../lib/selectors";
import type { AppData, ApplicationInput } from "../lib/types";

let clock = Date.UTC(2026, 10, 25, 12); // Wed 25 Nov 2026
let seq = 0;
const run = (state: AppData, action: Action) => reducer(state, { ...action, meta: { now: ++clock, id: `id${++seq}` } } as never);

const input = (over: Partial<ApplicationInput> = {}): ApplicationInput => ({
    company: "Acme", title: "SWE Intern", location: "", salaryMin: null, salaryMax: null, description: "",
    link: "", status: "Applied", appliedDate: "", deadline: "", followUpDate: "", resumeId: null, notes: "", ...over,
});

describe("reducer + selectors", () => {
    it("adding, updating and deleting applications keeps stats and activity in sync", () => {
        let s = createInitialData();
        s = run(s, { type: "application/add", input: input() });
        s = run(s, { type: "application/add", input: input({ company: "Beta", status: "Draft" }) });
        const [beta, acme] = s.applications;
        expect(applicationStats(s.applications)).toMatchObject({ total: 2, submitted: 1 });

        s = run(s, { type: "application/setStatus", id: acme.id, status: "Interview" });
        s = run(s, { type: "application/setStatus", id: acme.id, status: "Rejected" });
        const stats = applicationStats(s.applications);
        // Interview invitation is remembered from history even after rejection
        expect(stats.interviews).toBe(1);
        expect(stats.rejected).toBe(1);

        // Leaving Draft auto-fills an applied date
        s = run(s, { type: "application/setStatus", id: beta.id, status: "Applied" });
        expect(s.applications.find((a) => a.id === beta.id)!.appliedDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);

        s = run(s, { type: "application/delete", id: beta.id });
        expect(s.applications).toHaveLength(1);
        expect(s.activity[0].message).toContain("Deleted");
        expect(s.activity.some((a) => a.type === "status")).toBe(true);
    });

    it("setting the same status twice is a no-op", () => {
        let s = run(createInitialData(), { type: "application/add", input: input() });
        const before = s;
        s = run(s, { type: "application/setStatus", id: s.applications[0].id, status: "Applied" });
        expect(s).toBe(before);
    });

    it("deleting a resume detaches it from applications", () => {
        let s = run(createInitialData(), {
            type: "resume/add", resume: { id: "r1", name: "Main", fileName: "a.pdf", mimeType: "application/pdf", size: 10, text: "" },
        });
        s = run(s, { type: "application/add", input: input({ resumeId: "r1" }) });
        s = run(s, { type: "resume/delete", id: "r1" });
        expect(s.applications[0].resumeId).toBeNull();
    });

    it("roadmap and readiness reflect real progress only", () => {
        let s = createInitialData();
        expect(readiness(roadmap(s))).toBe(0);
        s = run(s, {
            type: "profile/save",
            profile: {
                ...PROFILE_DEFAULTS,
                name: "Sam", university: "State U", major: "CS", graduationDate: "2027-12", experienceLevel: "No experience yet",
                targetRole: "Frontend Developer", interests: ["Web Development"], linkedin: "", github: "",
            },
        });
        const stages = roadmap(s);
        expect(stages[0].done).toBe(true);
        expect(stages.filter((x) => x.done)).toHaveLength(1);
        expect(readiness(stages)).toBe(10);
    });

    it("skill gap uses aliases and the learning flow completes skills", () => {
        let s = createInitialData();
        s = run(s, { type: "profile/save", profile: { ...PROFILE_DEFAULTS, name: "A", university: "", major: "", graduationDate: "", experienceLevel: "No experience yet", targetRole: "Frontend Developer", interests: [], linkedin: "", github: "" } });
        s = run(s, { type: "skill/add", name: "js", level: "Intermediate", status: "have" });
        s = run(s, { type: "skill/add", name: "React", level: "Beginner", status: "learning" });
        let gap = skillGap(s);
        expect(gap.required.find((r) => r.name === "JavaScript")!.have).toBe(true);
        expect(gap.required.find((r) => r.name === "React")!.learning).toBe(true);
        s = run(s, { type: "skill/complete", id: s.skills[1].id });
        gap = skillGap(s);
        expect(gap.required.find((r) => r.name === "React")!.have).toBe(true);
        expect(roadmap(s).find((x) => x.id === "improve")!.done).toBe(true);
        // duplicate names are ignored
        expect(run(s, { type: "skill/add", name: "react", level: "Beginner", status: "have" }).skills).toHaveLength(2);
    });

    it("achievements unlock from data and interview progress uses the documented formula", () => {
        let s = createInitialData();
        expect(achievements(s).every((a) => !a.unlocked)).toBe(true);
        for (const q of ["b1", "b2", "t1", "t2", "t3"]) {
            s = run(s, { type: "interview/saveSession", session: { questionId: q, answer: "x", rating: 3, feedback: [] } });
        }
        s = run(s, { type: "interview/toggleChecklist", itemId: "c1" });
        const st = interviewStats(s);
        expect(st.practicedCount).toBe(5);
        expect(st.progress).toBe(Math.round(5 / 10 * 70 + 1 / 8 * 30));
        expect(achievements(s).find((a) => a.id === "practice-5")!.unlocked).toBe(true);
    });

    it("weekly progress and reminders are date-correct", () => {
        let s = run(createInitialData(), { type: "application/add", input: input({ followUpDate: "2026-11-27" }) });
        s = run(s, { type: "application/add", input: input({ company: "Old", status: "Rejected", followUpDate: "2026-11-26" }) });
        expect(weeklyProgress(s, clock).applications).toBe(2);
        const r = reminders(s, clock);
        expect(r).toHaveLength(1); // rejected apps don't get reminders
        expect(r[0].daysLeft).toBe(2);
    });

    it("normalizeData rejects junk and fills defaults", () => {
        expect(normalizeData(null)).toBeNull();
        expect(normalizeData({ version: 2 })).toBeNull();
        const d = normalizeData({ version: 1, applications: "bad" })!;
        expect(d.applications).toEqual([]);
        expect(d.settings.showTips).toBe(true);
    });
});

describe("analysis", () => {
    it("matches skills with boundaries and aliases, without false positives", () => {
        const names = extractSkills("Experience with React.js, Node, C++ and PostgreSQL. Let's go!").map((s) => s.name);
        expect(names).toEqual(expect.arrayContaining(["React", "Node.js", "C++", "PostgreSQL"]));
        expect(names).not.toContain("Go");
        expect(names).not.toContain("C");
        expect(extractSkills("We use Next.js").map((s) => s.name)).not.toContain("JavaScript");
    });

    it("computes keyword match percentages", () => {
        const cmp = compareKeywords("Skills: React, TypeScript, teamwork", "Need React, TypeScript, Docker and communication")!;
        expect(cmp.matched.map((s) => s.name).sort()).toEqual(["React", "TypeScript"]);
        expect(cmp.matchScore).toBe(50);
        expect(cmp.techScore).toBe(67);
        expect(compareKeywords("anything", "We like nice people")).toBeNull();
    });

    it("structure checks total 100 and score a decent resume well", () => {
        const resume = `Sam Lee | sam@uni.edu | github.com/sam
EDUCATION
State University, B.S. Computer Science, May 2027
PROJECTS
- Built a React app used by 200 users
- Reduced API latency by 40% with Redis caching
- Designed a Postgres schema for 5 services
- Led a team of 4 students
- Automated deploys, saving 3 hours weekly
SKILLS
React, TypeScript, Python ${"word ".repeat(260)}`;
        const checks = resumeStructureChecks(resume);
        expect(checks.reduce((n, c) => n + c.weight, 0)).toBe(100);
        expect(scoreChecks(checks)).toBe(100);
        expect(scoreChecks(resumeStructureChecks("hello"))).toBeLessThan(30);
    });

    it("answer feedback flags missing STAR parts and short answers", () => {
        const fb = answerFeedback("We did it.", { behavioral: true, starParts: { situation: "x", task: "", action: "We did it.", result: "" } });
        expect(fb.improve.join(" ")).toMatch(/Only 3 words/);
        expect(fb.improve.join(" ")).toMatch(/STAR parts/);
    });
});
