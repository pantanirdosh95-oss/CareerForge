"use client";

import Link from "next/link";
import { useState } from "react";
import { compareKeywords, resumeStructureChecks, scoreChecks } from "@/lib/analysis";
import { REFLECTIONS, citation } from "@/lib/content/stoic";
import { useStore } from "@/lib/store/StoreProvider";
import { Logo, ThemeToggle } from "../AppShell";
import { Icon, type IconName } from "../ui/Icon";

function PrimaryCta({ className = "" }: { className?: string }) {
    const { data, ready } = useStore();
    const returning = ready && data.profile !== null;
    return (
        <Link href={returning ? "/dashboard" : "/onboarding"} className={`btn btn-primary ${className}`}>
            {returning ? "Open your dashboard" : "Start your journey"} <Icon name="arrowRight" className="h-4 w-4" />
        </Link>
    );
}

const JOURNEY = [
    { x: 40, y: 250, label: "Profile" },
    { x: 150, y: 175, label: "Resume" },
    { x: 260, y: 205, label: "Skills" },
    { x: 370, y: 110, label: "Apply" },
    { x: 470, y: 50, label: "Offer" },
];

function JourneyArt() {
    const d = "M40 250 C 90 250, 100 175, 150 175 S 220 205, 260 205 S 330 110, 370 110 S 440 50, 470 50";
    return (
        <div className="relative">
            <div className="pointer-events-none absolute inset-0 -z-10 rounded-full bg-accent/15 blur-3xl" aria-hidden="true" />
            <svg viewBox="0 0 510 300" className="w-full" role="img" aria-label="Illustration of a career path rising from Profile to Resume, Skills, Apply and Offer">
                <defs>
                    <linearGradient id="path-grad" x1="0" x2="1">
                        <stop offset="0%" stopColor="var(--color-accent-2)" />
                        <stop offset="60%" stopColor="var(--color-accent)" />
                        <stop offset="100%" stopColor="var(--color-teal)" />
                    </linearGradient>
                </defs>
                {[60, 120, 180, 240].map((y) => <line key={y} x1="20" x2="490" y1={y} y2={y} stroke="var(--color-line)" strokeDasharray="2 6" />)}
                <path d={d} fill="none" stroke="var(--color-surface-3)" strokeWidth="10" strokeLinecap="round" />
                <path d={d} fill="none" stroke="url(#path-grad)" strokeWidth="4" strokeLinecap="round" className="draw-path" style={{ filter: "drop-shadow(0 0 8px var(--accent))" }} />
                {JOURNEY.map((p, i) => (
                    <g key={p.label} style={{ animation: `pop 0.5s cubic-bezier(0.2,0.9,0.3,1.2) ${0.5 + i * 0.35}s both`, transformOrigin: `${p.x}px ${p.y}px` }}>
                        <circle cx={p.x} cy={p.y} r="13" fill="var(--color-surface)" stroke="var(--color-accent)" strokeWidth="2" />
                        <circle cx={p.x} cy={p.y} r="5" fill={i === JOURNEY.length - 1 ? "var(--color-teal)" : "var(--color-accent)"} />
                        <text x={p.x} y={p.y + 34} textAnchor="middle" fontSize="13" fontWeight="600" fill="var(--color-ink-soft)">{p.label}</text>
                    </g>
                ))}
                <circle r="6" fill="#fff" style={{ offsetPath: `path("${d}")`, animation: "travel 6s cubic-bezier(0.45,0,0.2,1) 2.4s infinite", filter: "drop-shadow(0 0 6px #fff)" } as React.CSSProperties} />
            </svg>
        </div>
    );
}

function DemoDashboard() {
    const bars = [
        { label: "Applied", v: 9, c: "#60a5fa" },
        { label: "Under Review", v: 4, c: "#a78bfa" },
        { label: "Interview", v: 2, c: "#fb923c" },
        { label: "Offer", v: 1, c: "#34d399" },
    ];
    return (
        <div className="card relative overflow-hidden p-5 shadow-[var(--shadow-lift)]">
            <span className="chip absolute right-4 top-4 border-gold/50 text-gold-ink">Demonstration data</span>
            <p className="eyebrow">Dashboard preview</p>
            <p className="mt-1 text-lg font-semibold">Good evening, Alex</p>
            <div className="mt-4 grid grid-cols-3 gap-2">
                {[["Readiness", "62%"], ["Submitted", "16"], ["Interviews", "2"]].map(([k, v]) => (
                    <div key={k} className="rounded-lg bg-surface-2 px-3 py-2"><p className="text-[10px] text-ink-soft">{k}</p><p className="text-lg font-semibold">{v}</p></div>
                ))}
            </div>
            <div className="mt-4 space-y-2">
                {bars.map((b, i) => (
                    <div key={b.label} className="grid grid-cols-[5.5rem_1fr_1.5rem] items-center gap-2 text-xs">
                        <span className="text-ink-soft">{b.label}</span>
                        <span className="h-2 overflow-hidden rounded-full bg-surface-3"><span className="block h-full rounded-full" style={{ width: `${(b.v / 9) * 100}%`, background: b.c, animation: `grow 1s cubic-bezier(0.2,0.8,0.2,1) ${0.2 + i * 0.12}s both` }} /></span>
                        <span className="text-right tabular-nums">{b.v}</span>
                    </div>
                ))}
            </div>
            <div className="mt-4 rounded-lg border border-line bg-surface-2/60 p-3 text-xs">
                <p className="font-semibold">Recommended next</p>
                <p className="mt-0.5 text-ink-soft">Prepare for your interview: practice 3 behavioral questions.</p>
            </div>
        </div>
    );
}

const SAMPLE_RESUME = `Alex Rivera | alex@university.edu | github.com/alexr
EDUCATION
State University, B.S. Computer Science, May 2027
PROJECTS
- Built a React and TypeScript study planner used by 120 students
- Designed a REST API in Python with PostgreSQL
- Automated tests with pytest, cutting bugs by 30%
EXPERIENCE
- Led a team of 4 in a campus hackathon, placed 2nd
SKILLS
JavaScript, TypeScript, React, Python, SQL, Git`;

const SAMPLE_JD = `Software Engineering Intern. You will build features with React and TypeScript, write REST APIs in Node.js or Python, and work with PostgreSQL. Experience with Git, testing and Docker is a plus. Strong communication and teamwork skills required.`;

function ResumeDemo() {
    const [resume, setResume] = useState(SAMPLE_RESUME);
    const [jd, setJd] = useState(SAMPLE_JD);
    const [result, setResult] = useState<{ match: number; tech: number; ats: number; matched: string[]; missing: string[] } | null>(null);
    const [error, setError] = useState("");
    const run = () => {
        const cmp = compareKeywords(resume, jd);
        if (!cmp) return setError("No recognizable skills found in that job description.");
        setError("");
        setResult({ match: cmp.matchScore, tech: cmp.techScore, ats: scoreChecks(resumeStructureChecks(resume)), matched: cmp.matched.map((s) => s.name), missing: cmp.missing.map((s) => s.name) });
    };
    return (
        <div className="card p-6 sm:p-8">
            <div className="grid gap-4 lg:grid-cols-2">
                <label className="text-sm font-semibold">Resume <span className="font-normal text-ink-soft">(sample: edit it or paste yours)</span>
                    <textarea className="input mt-1.5 h-56 resize-none font-mono text-xs" value={resume} onChange={(e) => setResume(e.target.value)} />
                </label>
                <label className="text-sm font-semibold">Job description <span className="font-normal text-ink-soft">(sample)</span>
                    <textarea className="input mt-1.5 h-56 resize-none text-xs" value={jd} onChange={(e) => setJd(e.target.value)} />
                </label>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
                <button className="btn btn-primary" onClick={run}><Icon name="target" className="h-4 w-4" /> Run analysis</button>
                <p className="text-xs text-ink-soft">Runs entirely in your browser. Nothing is uploaded or stored.</p>
            </div>
            {error && <p className="mt-3 text-sm text-danger" role="alert">{error}</p>}
            {result && (
                <div className="mt-6 grid gap-4 border-t border-line pt-6 motion-safe:animate-rise md:grid-cols-[auto_1fr]" aria-live="polite">
                    <div className="flex gap-3">
                        {[["Keyword match", result.match], ["Tech alignment", result.tech], ["Format (est.)", result.ats]].map(([k, v]) => (
                            <div key={k as string} className="rounded-xl bg-surface-2 px-4 py-3 text-center"><p className="text-2xl font-semibold tabular-nums">{v}%</p><p className="text-[11px] text-ink-soft">{k}</p></div>
                        ))}
                    </div>
                    <div className="space-y-2 text-sm">
                        <p><span className="text-ink-soft">Found:</span> {result.matched.join(", ") || "none"}</p>
                        <p><span className="text-ink-soft">Missing:</span> {result.missing.join(", ") || "none"}</p>
                        <p className="text-[11px] text-ink-soft">Estimates from keyword and formatting rules, not what any employer or ATS will actually compute.</p>
                    </div>
                </div>
            )}
        </div>
    );
}

const CHAPTERS: { n: string; title: string; text: string; icon: IconName; points: string[] }[] = [
    { n: "01", title: "A roadmap that knows where you are", icon: "map", text: "Ten stages from profile to offer. Each one measured from what you've actually done, so your progress is never invented.", points: ["Personalized from onboarding", "Clear next step on every page", "Readiness you can explain"] },
    { n: "02", title: "Every application, one calm place", icon: "briefcase", text: "Cards, list, timeline or Kanban board. Status changes ripple through your dashboard, roadmap and activity automatically.", points: ["Deadlines & follow-up reminders", "Attach the resume you sent", "Drag-and-drop pipeline"] },
    { n: "03", title: "Resumes measured against real jobs", icon: "file", text: "Store versions, compare them with job descriptions, and see missing keywords and structural fixes, with scoring explained.", points: ["Keyword & skill alignment", "11 format checks", "Analysis history"] },
    { n: "04", title: "Skill gaps turned into projects", icon: "sprout", text: "Pick a target role, see the gap, and close it through portfolio projects worth talking about in interviews.", points: ["Role-based skill maps", "Learning roadmap", "Job-description comparison"] },
    { n: "05", title: "Interview practice that builds calm", icon: "mic", text: "Behavioral, technical and role-specific questions with a STAR editor, feedback and a history that shows your growth.", points: ["STAR-structured answers", "Prep checklist", "Progress over time"] },
];

const CHALLENGES = [
    { q: "“I don't have any experience yet.”", a: "Projects count. CareerForge helps you pick ones that close real skill gaps and present them well.", href: "/skills" },
    { q: "“I don't know where to start.”", a: "Onboarding builds a ten-stage roadmap with exactly one next step at a time.", href: "/onboarding" },
    { q: "“I keep getting rejected.”", a: "Track where applications stall to see patterns, and get steady support instead of shame.", href: "/applications" },
    { q: "“My search lives in 12 tabs.”", a: "Applications, resumes, deadlines and notes in a single workspace that stays in sync.", href: "/dashboard" },
];

export function LandingView() {
    const quote = REFLECTIONS.find((r) => r.id === "epictetus-disc-1-15")!;
    return (
        <div className="overflow-x-clip">
            <header className="glass sticky top-0 z-40 border-x-0 border-t-0">
                <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3" aria-label="Primary">
                    <Logo />
                    <div className="hidden items-center gap-6 text-sm text-ink-soft md:flex">
                        <a href="#features" className="transition hover:text-ink">Features</a>
                        <a href="#demo" className="transition hover:text-ink">Try it</a>
                        <a href="#students" className="transition hover:text-ink">For students</a>
                        <a href="#mentor" className="transition hover:text-ink">AI mentor</a>
                    </div>
                    <div className="flex items-center gap-1">
                        <ThemeToggle />
                        <PrimaryCta className="btn-sm" />
                    </div>
                </nav>
            </header>

            <main id="main">
                {/* Hero */}
                <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-16 lg:grid-cols-[1.1fr_1fr] lg:pt-24">
                    <div className="motion-safe:animate-rise">
                        <p className="chip mb-6 border-accent/40 text-accent"><Icon name="graduation" className="h-3.5 w-3.5" /> For university students & early-career professionals</p>
                        <h1 className="text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
                            From campus to career,
                            <span className="block font-serif font-normal italic text-gradient sm:text-7xl">mapped and measured.</span>
                        </h1>
                        <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
                            CareerForge turns the job search into a clear journey: a personal roadmap, an application tracker that keeps itself in sync, resume analysis, skill-gap planning and interview practice. Every number comes from what you actually do.
                        </p>
                        <div className="mt-8 flex flex-wrap items-center gap-3">
                            <PrimaryCta />
                            <a href="#demo" className="btn btn-secondary">Try the resume analyzer</a>
                        </div>
                        <p className="mt-5 flex items-center gap-2 text-xs text-ink-soft"><Icon name="lock" className="h-3.5 w-3.5" /> Free. No account needed during early access; your data stays in your browser.</p>
                    </div>
                    <div className="motion-safe:animate-[rise_0.8s_0.2s_both]"><JourneyArt /></div>
                </section>

                {/* Product preview */}
                <section className="mx-auto max-w-6xl px-5 pb-24">
                    <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.1fr]">
                        <div>
                            <p className="eyebrow mb-3">One workspace</p>
                            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">See where you stand, <span className="font-serif font-normal italic">and what&apos;s next.</span></h2>
                            <p className="mt-4 text-ink-soft">Your dashboard connects every part of your search: readiness, pipeline, reminders and a single recommended next step, recalculated the moment anything changes.</p>
                        </div>
                        <DemoDashboard />
                    </div>
                </section>

                {/* Chapters */}
                <section id="features" className="border-y border-line bg-surface/40 py-24">
                    <div className="mx-auto max-w-6xl px-5">
                        <p className="eyebrow mb-3">What&apos;s inside</p>
                        <h2 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">Five tools, <span className="font-serif font-normal italic">one connected journey.</span></h2>
                        <ol className="mt-14 space-y-4">
                            {CHAPTERS.map((c) => (
                                <li key={c.n} className="group grid gap-6 rounded-2xl border border-transparent p-6 transition duration-300 hover:border-line hover:bg-surface md:grid-cols-[5rem_1.2fr_1fr] md:items-center">
                                    <span className="font-serif text-5xl italic text-ink-soft/40 transition group-hover:text-accent">{c.n}</span>
                                    <div>
                                        <h3 className="flex items-center gap-2 text-xl font-semibold"><Icon name={c.icon} className="h-5 w-5 text-accent" /> {c.title}</h3>
                                        <p className="mt-2 text-ink-soft">{c.text}</p>
                                    </div>
                                    <ul className="space-y-1.5 text-sm">
                                        {c.points.map((p) => <li key={p} className="flex items-center gap-2"><Icon name="check" className="h-4 w-4 text-success" />{p}</li>)}
                                    </ul>
                                </li>
                            ))}
                        </ol>
                    </div>
                </section>

                {/* Live demo */}
                <section id="demo" className="mx-auto max-w-6xl px-5 py-24">
                    <p className="eyebrow mb-3">Try it now</p>
                    <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Compare a resume with a job, <span className="font-serif font-normal italic">in seconds.</span></h2>
                    <p className="mt-3 max-w-2xl text-ink-soft">This is the same analysis engine used inside the app. Edit the samples or paste your own.</p>
                    <div className="mt-8"><ResumeDemo /></div>
                </section>

                {/* Students */}
                <section id="students" className="border-y border-line bg-surface/40 py-24">
                    <div className="mx-auto max-w-6xl px-5">
                        <p className="eyebrow mb-3">Built around student realities</p>
                        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">If this sounds familiar, <span className="font-serif font-normal italic">you&apos;re in the right place.</span></h2>
                        <div className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-2">
                            {CHALLENGES.map((c) => (
                                <Link key={c.q} href={c.href} className="group bg-surface p-7 transition hover:bg-surface-2">
                                    <p className="font-serif text-2xl italic">{c.q}</p>
                                    <p className="mt-3 text-ink-soft">{c.a}</p>
                                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-accent">See how <Icon name="arrowRight" className="h-4 w-4 transition group-hover:translate-x-1" /></span>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>

                {/* AI mentor: honest status */}
                <section id="mentor" className="mx-auto max-w-6xl px-5 py-24">
                    <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
                        <div>
                            <p className="chip mb-4 border-gold/50 text-gold-ink">In development</p>
                            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">An AI mentor that <span className="font-serif font-normal italic">knows your journey.</span></h2>
                            <p className="mt-4 text-ink-soft">We&apos;re building a career mentor that works from your real profile, resumes and applications: explaining gaps, suggesting projects, and preparing you for specific interviews. It will never invent jobs, qualifications or outcomes, and it will ask before taking any action.</p>
                            <p className="mt-4 text-sm text-ink-soft">It isn&apos;t available yet. Everything else on this page works today.</p>
                        </div>
                        <div className="card space-y-3 p-6" aria-label="Concept preview of a mentor conversation, not a working feature">
                            <p className="eyebrow">Concept preview</p>
                            <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-accent px-4 py-2.5 text-sm text-on-accent">What should I focus on this week?</div>
                            <div className="max-w-[90%] rounded-2xl rounded-bl-md bg-surface-2 px-4 py-3 text-sm leading-relaxed">
                                You have an interview stage open and two core skills still missing for your target role. I&apos;d suggest three practice questions and one small project milestone. Want me to add them to your weekly goals?
                            </div>
                            <p className="text-[11px] text-ink-soft">Illustrative only. Not generated by an AI model.</p>
                        </div>
                    </div>
                </section>

                {/* Reflection */}
                <section className="border-y border-line bg-surface/40 py-24">
                    <figure className="mx-auto max-w-3xl px-5 text-center">
                        <Icon name="feather" className="mx-auto h-6 w-6 text-gold" />
                        <blockquote className="mt-6 font-serif text-3xl leading-snug sm:text-4xl">“{quote.text}”</blockquote>
                        <figcaption className="mt-5 text-sm text-ink-soft">{citation(quote)}</figcaption>
                        <p className="mx-auto mt-8 max-w-xl text-ink-soft">Careers are built slowly. CareerForge includes short Stoic reflections on patience, discipline and rejection, there when you want them and quiet when you don&apos;t.</p>
                    </figure>
                </section>

                {/* CTA */}
                <section className="mx-auto max-w-6xl px-5 py-24">
                    <div className="relative overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-surface to-surface-2 p-10 text-center sm:p-16">
                        <div className="pointer-events-none absolute left-1/2 top-0 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-accent/20 blur-3xl" aria-hidden="true" />
                        <h2 className="relative text-3xl font-semibold tracking-tight sm:text-5xl">Your next chapter <span className="font-serif font-normal italic text-gradient">starts with one step.</span></h2>
                        <p className="relative mx-auto mt-4 max-w-lg text-ink-soft">Five minutes of onboarding gives you a personal roadmap and a clear first move.</p>
                        <div className="relative mt-8 flex justify-center"><PrimaryCta /></div>
                    </div>
                </section>
            </main>

            <footer className="border-t border-line">
                <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-sm text-ink-soft sm:flex-row sm:items-center sm:justify-between">
                    <Logo />
                    <nav className="flex flex-wrap gap-5" aria-label="Footer">
                        <Link href="/privacy" className="hover:text-ink">Privacy</Link>
                        <Link href="/accessibility" className="hover:text-ink">Accessibility</Link>
                        <Link href="/career-center" className="hover:text-ink">Student resources</Link>
                    </nav>
                    <p className="text-xs">Early access · © {new Date().getFullYear()} CareerForge</p>
                </div>
            </footer>
        </div>
    );
}
