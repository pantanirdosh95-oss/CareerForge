import { describe, expect, it } from "vitest";
import { runCommand } from "../lib/commands";
import { findProject } from "../lib/content/projects";
import { achievements, recommendProjects, roadmap, xpBreakdown } from "../lib/selectors";
import { createInitialData, reducer, type Action } from "../lib/store/reducer";
import { PROFILE_DEFAULTS } from "../lib/store/storage";
import type { AppData } from "../lib/types";

let clock = Date.UTC(2026, 10, 25, 12);
let seq = 0;
const run = (s: AppData, a: Action) => reducer(s, { ...a, meta: { now: ++clock, id: `p${++seq}` } } as never);

function frontendStudent() {
    let s = createInitialData();
    s = run(s, { type: "profile/save", profile: { ...PROFILE_DEFAULTS, name: "Sam", university: "U", major: "CS", graduationDate: "2027-12", experienceLevel: "No experience yet", targetRole: "Frontend Developer", interests: ["Web Development"], linkedin: "", github: "" } });
    for (const n of ["HTML", "CSS", "JavaScript"]) s = run(s, { type: "skill/add", name: n, level: "Intermediate", status: "have" });
    return s;
}

describe("project recommendations", () => {
    it("ranks projects that prove missing core skills for the target role first", () => {
        const recs = recommendProjects(frontendStudent());
        const top = recs[0];
        expect(top.project.roles).toContain("Frontend Developer");
        expect(top.closes.length).toBeGreaterThan(0);
        // nothing that only serves unrelated roles should outrank role-relevant projects
        expect(recs.slice(0, 3).every((r) => r.project.roles.includes("Frontend Developer"))).toBe(true);
        expect(top.reasons.join(" ")).toMatch(/core for Frontend Developer/);
    });

    it("start → milestones → complete updates roadmap, XP, achievements and activity", () => {
        let s = frontendStudent();
        const p = findProject("portfolio-site")!;
        s = run(s, { type: "project/start", projectId: p.id, title: p.title });
        expect(roadmap(s).find((x) => x.id === "improve")!.progress).toBe(0.5);
        for (let i = 0; i < p.milestones.length; i++) {
            s = run(s, { type: "project/toggleMilestone", projectId: p.id, index: i, total: p.milestones.length, title: p.title });
        }
        expect(s.projects[0].status).toBe("done");
        expect(roadmap(s).find((x) => x.id === "improve")!.done).toBe(true);
        expect(achievements(s).find((a) => a.id === "first-project")!.unlocked).toBe(true);
        expect(xpBreakdown(s).parts.find((x) => x.label === "Projects completed")!.xp).toBe(50);
        expect(s.activity[0].message).toMatch(/Completed project/);
        // unticking reopens it
        s = run(s, { type: "project/toggleMilestone", projectId: p.id, index: 0, total: p.milestones.length, title: p.title });
        expect(s.projects[0].status).toBe("building");
    });

    it("Forger recommends a project from real data", () => {
        const r = runCommand("What project should I build?", frontendStudent(), clock);
        expect(r.reply).toMatch(/^Top pick: “/);
        expect(r.links?.[0].href).toBe("/projects");
        expect(runCommand("open project lab", frontendStudent(), clock).navigate).toBe("/projects");
    });
});
