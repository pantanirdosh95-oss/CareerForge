import { describe, expect, it } from "vitest";
import { runCommand } from "../lib/commands";
import { levelInfo, xpBreakdown } from "../lib/selectors";
import { createInitialData, reducer, type Action } from "../lib/store/reducer";
import type { AppData } from "../lib/types";

let clock = Date.UTC(2026, 10, 25, 12);
let seq = 0;
const run = (s: AppData, a: Action) => reducer(s, { ...a, meta: { now: ++clock, id: `c${++seq}` } } as never);
const base = { location: "", salaryMin: null, salaryMax: null, description: "", link: "", appliedDate: "", deadline: "", followUpDate: "", resumeId: null, notes: "" };

function sample() {
    let s = createInitialData();
    s = run(s, { type: "application/add", input: { ...base, company: "Acme", title: "SWE Intern", status: "Pending" } });
    s = run(s, { type: "application/add", input: { ...base, company: "Globex", title: "Data Intern", status: "Draft" } });
    return s;
}

describe("Forge commands", () => {
    it("answers counts from real data", () => {
        const s = sample();
        expect(runCommand("How many applications are pending?", s, clock).reply).toMatch(/^1 application is marked Pending/);
        expect(runCommand("how many drafts", s, clock).reply).toMatch(/1 draft/);
        expect(runCommand("total applications", s, clock).reply).toMatch(/tracking 2 applications/);
    });

    it("pre-fills a new application but never adds it without confirmation", () => {
        const s = sample();
        const r = runCommand("Add application at Google for SWE Intern", s, clock);
        expect(r.navigate).toBe("/applications?new=1&company=Google&title=SWE+Intern");
        expect(r.reply).toMatch(/Nothing is added until you confirm/);
    });

    it("navigates, changes settings, and reports a specific application's status", () => {
        const s = sample();
        expect(runCommand("open career center", s, clock).navigate).toBe("/career-center");
        expect(runCommand("skills", s, clock).navigate).toBeUndefined(); // bare "skills" = skill gap question
        expect(runCommand("go to resumes", s, clock).navigate).toBe("/resumes");
        expect(runCommand("open skills page", s, clock).navigate).toBe("/skills");
        expect(runCommand("switch to light mode", s, clock).settings).toEqual({ theme: "light" });
        expect(runCommand("turn hud off", s, clock).settings).toEqual({ hud: false });
        expect(runCommand("what's the status of acme", s, clock).reply).toMatch(/SWE Intern at Acme: “Pending”/);
    });

    it("falls back honestly instead of inventing answers", () => {
        expect(runCommand("find me jobs in Baltimore", sample(), clock).reply).toMatch(/can't handle that one yet/);
    });
});

describe("XP & levels", () => {
    it("derives XP from current state, so deleting removes it", () => {
        let s = sample();
        const before = xpBreakdown(s).total; // 1 submitted*10 + 2 saved*5
        expect(before).toBe(20);
        s = run(s, { type: "application/delete", id: s.applications[0].id });
        expect(xpBreakdown(s).total).toBeLessThan(before);
    });
    it("levels follow 0/100/300/600 thresholds", () => {
        expect(levelInfo(0).level).toBe(1);
        expect(levelInfo(99).level).toBe(1);
        expect(levelInfo(100).level).toBe(2);
        expect(levelInfo(300)).toMatchObject({ level: 3, intoLevel: 0, levelSize: 300 });
    });
});
