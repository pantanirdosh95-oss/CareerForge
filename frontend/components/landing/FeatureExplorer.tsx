"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { SectionColor } from "@/lib/selectors";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { SECTION } from "../theme";
import { Tilt } from "../fx/Tilt";
import { Icon, type IconName } from "../ui/Icon";

type Feature = {
    id: string;
    tab: string;
    title: string;
    text: string;
    icon: IconName;
    color: SectionColor;
    points: string[];
    preview: () => ReactNode;
};

const ROTATE_MS = 7000;

// ---------- Mini previews (illustrative, labeled as examples) ----------

function RoadmapPreview() {
    const stages = [
        { t: "Complete your profile", done: true },
        { t: "Upload your resume", done: true },
        { t: "Analyze against a job", done: true },
        { t: "Identify missing skills", current: true },
        { t: "Submit applications" },
    ];
    return (
        <div className="relative pl-8">
            <div className="absolute bottom-3 left-[11px] top-3 w-0.5 rounded-full bg-surface-3" />
            <div className="absolute left-[11px] top-3 w-0.5 rounded-full bg-gradient-to-b from-accent to-[var(--hud)] shadow-[0_0_10px_var(--accent)]" style={{ height: "62%", animation: "grow-y 1.2s cubic-bezier(0.2,0.8,0.2,1) both" }} />
            <ul className="space-y-3">
                {stages.map((s, i) => (
                    <li key={s.t} className="relative flex items-center gap-3" style={{ animation: `rise 0.45s cubic-bezier(0.2,0.8,0.2,1) ${i * 90}ms both` }}>
                        <span className={`absolute -left-8 grid h-6 w-6 place-items-center rounded-full text-[10px] font-semibold ${s.done ? "bg-gradient-to-br from-accent to-accent-2 text-on-accent" : s.current ? "border border-accent bg-surface text-accent-ink ring-4 ring-accent/15" : "border border-line-strong bg-surface text-ink-soft"}`}>
                            {s.done ? <Icon name="check" className="h-3 w-3" /> : i + 1}
                        </span>
                        <span className={`flex-1 rounded-lg px-3 py-2 text-sm ${s.current ? "border border-accent/40 bg-pineapple-soft font-medium" : "text-ink-soft"}`}>{s.t}</span>
                        {s.current && <span className="chip border-accent/40 text-[10px] text-accent-ink">You are here</span>}
                    </li>
                ))}
            </ul>
        </div>
    );
}

function TrackerPreview() {
    const cols = [
        { name: "Applied", color: "#60a5fa", cards: ["Globex · SWE Intern", "Initech · UI Eng."] },
        { name: "Interview", color: "#fb923c", cards: ["Acme · Frontend"] },
        { name: "Offer", color: "#34d399", cards: ["Hooli · Web Dev"] },
    ];
    return (
        <div className="grid grid-cols-3 gap-3">
            {cols.map((c, ci) => (
                <div key={c.name} className="rounded-xl border border-line bg-surface-2/50 p-2.5">
                    <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold">
                        <span className="h-2 w-2 rounded-full" style={{ background: c.color }} />{c.name}
                        <span className="ml-auto text-ink-soft">{c.cards.length}</span>
                    </p>
                    <div className="space-y-2">
                        {c.cards.map((card, i) => (
                            <div key={card} className="rounded-lg border border-line bg-surface p-2 text-[11px] shadow-[var(--shadow-sticker)]" style={{ animation: `rise 0.45s cubic-bezier(0.2,0.8,0.2,1) ${(ci * 2 + i) * 110}ms both` }}>
                                <p className="font-medium">{card.split(" · ")[0]}</p>
                                <p className="text-ink-soft">{card.split(" · ")[1]}</p>
                            </div>
                        ))}
                        {ci === 1 && <div className="rounded-lg border border-dashed border-accent/50 p-2 text-center text-[10px] text-accent-ink" style={{ animation: "pulse-core 2.4s ease-in-out infinite" }}>Drop to move</div>}
                    </div>
                </div>
            ))}
        </div>
    );
}

function ResumePreview() {
    const score = 72;
    const r = 34, c = 2 * Math.PI * r;
    return (
        <div className="grid items-center gap-5 sm:grid-cols-[auto_1fr]">
            <div className="relative mx-auto grid h-24 w-24 place-items-center">
                <svg viewBox="0 0 80 80" className="h-24 w-24 -rotate-90">
                    <circle cx="40" cy="40" r={r} fill="none" stroke="var(--color-surface-3)" strokeWidth="6" />
                    <circle cx="40" cy="40" r={r} fill="none" stroke="var(--color-rose)" strokeWidth="6" strokeLinecap="round" strokeDasharray={c}
                        style={{ strokeDashoffset: c * (1 - score / 100), animation: "dash-in 1.2s cubic-bezier(0.2,0.8,0.2,1) both", ["--dash-from" as string]: c }} />
                </svg>
                <div className="absolute text-center"><p className="text-xl font-semibold">{score}%</p><p className="text-[9px] text-ink-soft">match</p></div>
            </div>
            <div className="space-y-3 text-xs">
                <div>
                    <p className="mb-1.5 font-semibold text-ink-soft">Found in resume</p>
                    <div className="flex flex-wrap gap-1.5">{["React", "TypeScript", "Git", "SQL"].map((k, i) => <span key={k} className="chip text-emerald-ink" style={{ animation: `pop 0.35s ease-out ${200 + i * 80}ms both` }}>{k}</span>)}</div>
                </div>
                <div>
                    <p className="mb-1.5 font-semibold text-ink-soft">Missing</p>
                    <div className="flex flex-wrap gap-1.5">{["Docker", "Testing"].map((k, i) => <span key={k} className="chip text-rose-ink" style={{ animation: `pop 0.35s ease-out ${600 + i * 80}ms both` }}>{k}</span>)}</div>
                </div>
                <p className="flex items-center gap-1.5 text-ink-soft"><Icon name="check" className="h-3.5 w-3.5 text-success" /> 9 of 11 format checks passed</p>
            </div>
        </div>
    );
}

function SkillsPreview() {
    const skills = [
        { n: "HTML & CSS", v: 100, have: true },
        { n: "JavaScript", v: 100, have: true },
        { n: "React", v: 55, learning: true },
        { n: "TypeScript", v: 0 },
        { n: "Accessibility", v: 0 },
    ];
    return (
        <div className="space-y-2.5">
            <div className="mb-1 flex items-center justify-between text-xs"><span className="font-semibold">Frontend Developer</span><span className="text-ink-soft">core coverage <span className="font-semibold text-emerald-ink">40%</span></span></div>
            {skills.map((s, i) => (
                <div key={s.n} className="grid grid-cols-[7rem_1fr_4.5rem] items-center gap-3 text-xs">
                    <span className={s.v ? "" : "text-ink-soft"}>{s.n}</span>
                    <span className="h-1.5 overflow-hidden rounded-full bg-surface-3">
                        <span className={`block h-full rounded-full ${s.learning ? "bg-amber" : "bg-emerald"}`} style={{ width: `${s.v}%`, animation: `grow 0.9s cubic-bezier(0.2,0.8,0.2,1) ${i * 100}ms both` }} />
                    </span>
                    <span className={`text-right text-[10px] ${s.have ? "text-emerald-ink" : s.learning ? "text-amber-ink" : "text-ink-soft"}`}>{s.have ? "Have" : s.learning ? "Learning" : "Missing"}</span>
                </div>
            ))}
            <div className="mt-3 rounded-lg border border-line bg-surface-2/50 p-3 text-xs">
                <p className="text-ink-soft">Next project</p>
                <p className="font-medium">Convert one of your JS projects to TypeScript</p>
            </div>
        </div>
    );
}

function InterviewPreview() {
    const star = [
        ["Situation", "Team project two weeks behind"],
        ["Task", "Own the backend API"],
        ["Action", "Split tasks, paired daily, tests first"],
        ["Result", "Shipped 3 days early · 95% grade"],
    ];
    return (
        <div>
            <p className="rounded-lg bg-amber-soft px-3 py-2 text-xs font-medium text-amber-ink">“Tell me about a challenge you overcame.”</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
                {star.map(([k, v], i) => (
                    <div key={k} className="rounded-lg border border-line bg-surface-2/50 p-2.5 text-[11px]" style={{ animation: `rise 0.45s cubic-bezier(0.2,0.8,0.2,1) ${i * 120}ms both` }}>
                        <p className="font-semibold text-amber-ink">{k}</p>
                        <p className="text-ink-soft">{v}</p>
                    </div>
                ))}
            </div>
            <div className="mt-3 flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-success"><Icon name="check" className="h-3.5 w-3.5" /> All four STAR parts have substance</span>
                <span className="tracking-widest text-amber" aria-label="Self rating 4 of 5">★★★★<span className="text-surface-3">★</span></span>
            </div>
        </div>
    );
}

const FEATURES: Feature[] = [
    { id: "roadmap", tab: "Roadmap", icon: "map", color: "pineapple", title: "A roadmap that knows where you are", text: "Ten stages from profile to offer, each measured from what you've actually done, so your progress is never invented.", points: ["Personalized from onboarding", "One clear next step", "Readiness you can explain"], preview: RoadmapPreview },
    { id: "tracker", tab: "Tracker", icon: "briefcase", color: "sky", title: "Every application, one calm place", text: "Cards, list, timeline or Kanban. Status changes ripple through your dashboard, roadmap and activity automatically.", points: ["Deadline & follow-up reminders", "Attach the resume you sent", "Drag-and-drop pipeline"], preview: TrackerPreview },
    { id: "resume", tab: "Resume", icon: "file", color: "rose", title: "Resumes measured against real jobs", text: "Compare any version with a job description and see missing keywords and format fixes, with every score explained.", points: ["Keyword & skill alignment", "11 format checks", "Analysis history"], preview: ResumePreview },
    { id: "skills", tab: "Skills", icon: "sprout", color: "emerald", title: "Skill gaps turned into projects", text: "Pick a target role, see the gap, and close it through portfolio projects worth talking about in interviews.", points: ["Role-based skill maps", "Learning roadmap", "Job-description comparison"], preview: SkillsPreview },
    { id: "interview", tab: "Interview", icon: "mic", color: "amber", title: "Interview practice that builds calm", text: "Behavioral, technical and role questions with a STAR editor, instant feedback and a history that shows your growth.", points: ["STAR-structured answers", "Prep checklist", "Progress over time"], preview: InterviewPreview },
];

export function FeatureExplorer() {
    const [active, setActive] = useState(0);
    const [paused, setPaused] = useState(false);
    const reduce = useReducedMotion();
    const tabs = useRef<(HTMLButtonElement | null)[]>([]);
    const list = useRef<HTMLDivElement>(null);

    // On narrow screens the tabs scroll sideways: keep the active one centered.
    // Only the strip scrolls horizontally; the page itself never moves.
    useEffect(() => {
        const el = list.current, tab = tabs.current[active];
        if (!el || !tab || el.scrollWidth <= el.clientWidth) return;
        el.scrollTo({ left: tab.offsetLeft - (el.clientWidth - tab.clientWidth) / 2, behavior: reduce ? "auto" : "smooth" });
    }, [active, reduce]);

    // auto-advance unless paused or reduced motion is preferred
    useEffect(() => {
        if (paused || reduce) return;
        const id = setTimeout(() => setActive((a) => (a + 1) % FEATURES.length), ROTATE_MS);
        return () => clearTimeout(id);
    }, [active, paused, reduce]);

    const select = (i: number, focus = false) => {
        setActive(i);
        if (focus) tabs.current[i]?.focus();
    };
    const onKey = (e: KeyboardEvent) => {
        const last = FEATURES.length - 1;
        if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); select(active === last ? 0 : active + 1, true); }
        if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); select(active === 0 ? last : active - 1, true); }
        if (e.key === "Home") { e.preventDefault(); select(0, true); }
        if (e.key === "End") { e.preventDefault(); select(last, true); }
    };

    const f = FEATURES[active];
    const c = SECTION[f.color];
    const Preview = f.preview;

    return (
        <div
            className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,340px)_1fr]"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocusCapture={() => setPaused(true)}
            onBlurCapture={() => setPaused(false)}
        >
            {/* Tabs */}
            <div ref={list} role="tablist" aria-label="CareerForge features" aria-orientation="vertical" onKeyDown={onKey} className="relative flex snap-x gap-2 overflow-x-auto pb-1 [scrollbar-width:none] lg:flex-col lg:overflow-visible lg:pb-0">
                {FEATURES.map((ft, i) => {
                    const sc = SECTION[ft.color];
                    const on = i === active;
                    return (
                        <button
                            key={ft.id}
                            ref={(el) => { tabs.current[i] = el; }}
                            role="tab"
                            id={`tab-${ft.id}`}
                            aria-selected={on}
                            aria-controls={`panel-${ft.id}`}
                            tabIndex={on ? 0 : -1}
                            onClick={() => select(i)}
                            className={`group relative flex shrink-0 snap-center items-center gap-3 overflow-hidden rounded-xl border px-3 py-2.5 sm:px-4 sm:py-3 text-left transition-all duration-300 lg:min-w-0 ${on ? "border-line-strong bg-surface shadow-[var(--shadow-lift)]" : "border-transparent hover:border-line hover:bg-surface/60"}`}
                        >
                            <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl sm:h-10 sm:w-10 transition-all duration-300 ${on ? `${sc.soft} ${sc.ink} scale-105` : "bg-surface-2 text-ink-soft group-hover:text-ink"}`} style={on ? { boxShadow: `0 0 22px -6px ${sc.hex}` } : undefined}>
                                <Icon name={ft.icon} className="h-5 w-5" />
                            </span>
                            <span className="min-w-0">
                                <span className={`block text-sm font-semibold ${on ? "" : "text-ink-soft group-hover:text-ink"}`}>{ft.tab}</span>
                                <span className="hidden truncate text-xs text-ink-soft lg:block">{ft.title}</span>
                            </span>
                            {/* progress bar for auto-rotation */}
                            {on && !reduce && (
                                <span className="absolute inset-x-0 bottom-0 h-0.5 bg-surface-3" aria-hidden="true">
                                    <span key={`${active}-${paused}`} className="block h-full" style={{ background: sc.hex, animation: paused ? "none" : `grow ${ROTATE_MS}ms linear both`, width: paused ? "100%" : undefined, opacity: paused ? 0.35 : 1 }} />
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Panel */}
            <div role="tabpanel" id={`panel-${f.id}`} aria-labelledby={`tab-${f.id}`} className="card relative overflow-hidden p-6 sm:p-8">
                <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full blur-3xl transition-colors duration-500" style={{ background: `color-mix(in oklab, ${c.hex} 18%, transparent)` }} aria-hidden="true" />
                <div key={f.id} className="relative grid gap-8 xl:grid-cols-[1fr_1.15fr] xl:items-center">
                    <div style={{ animation: "rise 0.5s cubic-bezier(0.2,0.8,0.2,1) both" }}>
                        <span className={`chip ${c.ink}`}><Icon name={f.icon} className="h-3.5 w-3.5" /> {f.tab}</span>
                        <h3 className="mt-4 text-2xl font-semibold tracking-tight">{f.title}</h3>
                        <p className="mt-3 text-ink-soft">{f.text}</p>
                        <ul className="mt-5 space-y-2 text-sm">
                            {f.points.map((p, i) => (
                                <li key={p} className="flex items-center gap-2.5" style={{ animation: `rise 0.4s ease-out ${150 + i * 80}ms both` }}>
                                    <span className={`grid h-5 w-5 place-items-center rounded-full ${c.soft} ${c.ink}`}><Icon name="check" className="h-3 w-3" /></span>
                                    {p}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <Tilt max={9} className="rounded-2xl">
                        <div className="relative rounded-2xl border border-line bg-canvas/60 p-5 shadow-[var(--shadow-lift)]" style={{ animation: "pop 0.5s cubic-bezier(0.2,0.8,0.2,1) 0.1s both" }}>
                            <span className="absolute right-3 top-3 text-[9px] uppercase tracking-[0.2em] text-ink-soft/70">Example</span>
                            <div className="pt-3"><Preview /></div>
                        </div>
                    </Tilt>
                </div>
            </div>
        </div>
    );
}
