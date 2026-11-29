"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { compareKeywords, resumeStructureChecks, scoreChecks } from "@/lib/analysis";
import { REFLECTIONS, THEME_LABELS, citation, type Reflection } from "@/lib/content/stoic";
import { useStore } from "@/lib/store/StoreProvider";
import { cityFromTimeZone, greetingFor, longDate } from "@/lib/locale";
import { useNow } from "@/lib/useNow";
import { ThemeToggle } from "../AppShell";
import { BrandMark, Logo } from "../brand/Logo";
import { Tilt } from "../fx/Tilt";
import { Expandable } from "../ui/Bits";
import { Icon, type IconName } from "../ui/Icon";
import { FeatureExplorer } from "./FeatureExplorer";
import { Globe } from "./Globe";

function PrimaryCta({ className = "" }: { className?: string }) {
    const { data, ready } = useStore();
    const returning = ready && data.profile !== null;
    return (
        <Link href={returning ? "/dashboard" : "/onboarding"} className={`btn btn-primary ${className}`}>
            {returning ? "Open your dashboard" : "Start forging"} <Icon name="arrowRight" className="h-4 w-4" />
        </Link>
    );
}

/** Time-of-day greeting with today's date and the visitor's city (from their time zone). */
function HeroGreeting() {
    const now = useNow();
    const { data, ready } = useStore();
    if (!now) return <div className="mb-6 h-8" aria-hidden="true" />; // reserve space; filled in the browser
    const city = cityFromTimeZone();
    const name = ready ? data.profile?.name.split(" ")[0] : undefined;
    return (
        <p className="glass mb-6 inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-full px-4 py-1.5 text-sm" style={{ animation: "rise 0.6s ease-out both" }}>
            <span className="h-2 w-2 rounded-full bg-accent shadow-[0_0_8px_var(--accent)]" aria-hidden="true" />
            <span className="font-semibold">{greetingFor(now)}{name ? `, ${name}` : ""}{city && !name ? ` from ${city}` : ""}</span>
            <span className="text-ink-soft">· {longDate(now)}{city && name ? ` · ${city}` : ""}</span>
        </p>
    );
}

function SectionHead({ eyebrow, title, accent, text, center = false }: { eyebrow: string; title: string; accent?: string; text?: string; center?: boolean }) {
    return (
        <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
            <p className="eyebrow mb-3">{eyebrow}</p>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                {title} {accent && <span className="text-gradient">{accent}</span>}
            </h2>
            {text && <p className="mt-4 text-lg leading-relaxed text-ink-soft">{text}</p>}
        </div>
    );
}

// ---------- Hero: a 3D scene of the career path with floating milestone cards ----------

const JOURNEY = [
    { x: 40, y: 250, label: "Profile" },
    { x: 150, y: 175, label: "Resume" },
    { x: 260, y: 205, label: "Skills" },
    { x: 370, y: 110, label: "Apply" },
    { x: 470, y: 50, label: "Offer" },
];

function HeroScene() {
    const d = "M40 250 C 90 250, 100 175, 150 175 S 220 205, 260 205 S 330 110, 370 110 S 440 50, 470 50";
    const chips: { icon: IconName; text: string; sub: string; pos: string; depth: string; delay: string }[] = [
        { icon: "file", text: "Resume matched", sub: "keywords aligned", pos: "-left-4 top-2", depth: "depth-2", delay: "0s" },
        { icon: "sprout", text: "Skill forged", sub: "TypeScript learned", pos: "-right-6 top-[56%]", depth: "depth-3", delay: "1.2s" },
        { icon: "trophy", text: "Offer in hand", sub: "milestone reached", pos: "left-[16%] -bottom-5", depth: "depth-1", delay: "2.4s" },
    ];
    return (
        <Tilt max={10} glare={false} className="mx-auto w-full max-w-[540px]">
            <div className="relative" style={{ transformStyle: "preserve-3d" }}>
                <div className="pointer-events-none absolute inset-10 -z-10 rounded-full bg-accent/20 blur-3xl" aria-hidden="true" />
                <div className="glass rounded-3xl p-4 shadow-[var(--shadow-lift)]">
                    <svg viewBox="0 0 510 300" className="w-full" role="img" aria-label="A career path rising from Profile through Resume, Skills and Apply to Offer">
                        <defs>
                            <linearGradient id="path-grad" x1="0" x2="1">
                                <stop offset="0%" stopColor="var(--color-accent-2)" />
                                <stop offset="60%" stopColor="var(--color-accent)" />
                                <stop offset="100%" stopColor="var(--color-emerald)" />
                            </linearGradient>
                        </defs>
                        {[60, 120, 180, 240].map((y) => <line key={y} x1="20" x2="490" y1={y} y2={y} stroke="var(--color-line)" strokeDasharray="2 6" />)}
                        <path d={d} fill="none" stroke="var(--color-surface-3)" strokeWidth="10" strokeLinecap="round" />
                        <path d={d} fill="none" stroke="url(#path-grad)" strokeWidth="4" strokeLinecap="round" className="draw-path" style={{ filter: "drop-shadow(0 0 8px var(--accent))" }} />
                        {JOURNEY.map((p, i) => (
                            <g key={p.label} style={{ animation: `pop 0.5s cubic-bezier(0.2,0.9,0.3,1.2) ${0.5 + i * 0.35}s both`, transformOrigin: `${p.x}px ${p.y}px` }}>
                                <circle cx={p.x} cy={p.y} r="13" fill="var(--color-surface)" stroke="var(--color-accent)" strokeWidth="2" />
                                <circle cx={p.x} cy={p.y} r="5" fill={i === JOURNEY.length - 1 ? "var(--color-emerald)" : "var(--color-accent)"} />
                                <text x={p.x} y={p.y + 34} textAnchor="middle" fontSize="13" fontWeight="600" fill="var(--color-ink-soft)">{p.label}</text>
                            </g>
                        ))}
                        <circle r="6" fill="#fff" style={{ offsetPath: `path("${d}")`, animation: "travel 6s cubic-bezier(0.45,0,0.2,1) 2.4s infinite", filter: "drop-shadow(0 0 6px #fff)" } as React.CSSProperties} />
                    </svg>
                </div>
                {chips.map((c) => (
                    <div key={c.text} className={`absolute ${c.pos} ${c.depth} hidden sm:block`} aria-hidden="true">
                        <div className="glass bob flex items-center gap-2.5 rounded-xl px-3 py-2 shadow-[var(--shadow-lift)]" style={{ animationDelay: c.delay }}>
                            <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent/15 text-accent-ink"><Icon name={c.icon} className="h-4 w-4" /></span>
                            <span><span className="block text-xs font-semibold">{c.text}</span><span className="block text-[10px] text-ink-soft">{c.sub}</span></span>
                        </div>
                    </div>
                ))}
            </div>
        </Tilt>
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
        <Tilt className="rounded-2xl">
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
        </Tilt>
    );
}

// ---------- Compact live resume-vs-job demo ----------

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
    const [tab, setTab] = useState<"resume" | "job">("resume");
    const [resume, setResume] = useState(SAMPLE_RESUME);
    const [jd, setJd] = useState(SAMPLE_JD);
    // Results update live as you type
    const result = useMemo(() => {
        const cmp = compareKeywords(resume, jd);
        if (!cmp) return null;
        return { match: cmp.matchScore, ats: scoreChecks(resumeStructureChecks(resume)), matched: cmp.matched.map((s) => s.name), missing: cmp.missing.map((s) => s.name) };
    }, [resume, jd]);
    const r = 30, circ = 2 * Math.PI * r;

    return (
        <div className="card grid overflow-hidden md:grid-cols-[1.2fr_1fr]">
            <div className="border-b border-line p-5 md:border-b-0 md:border-r">
                <div role="tablist" aria-label="Demo input" className="mb-3 inline-flex rounded-lg border border-line bg-surface-2 p-0.5 text-xs font-semibold">
                    {(["resume", "job"] as const).map((t) => (
                        <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
                            className={`rounded-md px-3 py-1.5 transition ${tab === t ? "bg-surface text-ink shadow-[var(--shadow-sticker)]" : "text-ink-soft hover:text-ink"}`}>
                            {t === "resume" ? "Resume" : "Job description"}
                        </button>
                    ))}
                </div>
                <label className="sr-only" htmlFor="demo-text">{tab === "resume" ? "Resume text" : "Job description text"}</label>
                <textarea
                    id="demo-text"
                    className="input h-40 resize-none text-xs leading-relaxed"
                    value={tab === "resume" ? resume : jd}
                    onChange={(e) => (tab === "resume" ? setResume(e.target.value) : setJd(e.target.value))}
                />
                <p className="mt-2 text-[11px] text-ink-soft">Sample text: edit it or paste your own. Nothing is uploaded.</p>
            </div>
            <div className="p-5" aria-live="polite">
                {result ? (
                    <>
                        <div className="flex items-center gap-4">
                            <div className="relative grid h-20 w-20 shrink-0 place-items-center">
                                <svg viewBox="0 0 72 72" className="h-20 w-20 -rotate-90" aria-hidden="true">
                                    <circle cx="36" cy="36" r={r} fill="none" stroke="var(--color-surface-3)" strokeWidth="6" />
                                    <circle cx="36" cy="36" r={r} fill="none" stroke="var(--color-accent)" strokeWidth="6" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - result.match / 100)} style={{ transition: "stroke-dashoffset 0.6s ease" }} />
                                </svg>
                                <span className="absolute text-lg font-bold tabular-nums">{result.match}%</span>
                            </div>
                            <div className="text-sm">
                                <p className="font-semibold">Keyword match</p>
                                <p className="text-xs text-ink-soft">Format score (est.): <span className="font-semibold text-ink">{result.ats}/100</span></p>
                            </div>
                        </div>
                        <div className="mt-4 space-y-3 text-xs">
                            <div>
                                <p className="mb-1.5 font-semibold text-ink-soft">Found ({result.matched.length})</p>
                                <div className="flex flex-wrap gap-1">{result.matched.map((k) => <span key={k} className="chip text-emerald-ink">{k}</span>)}</div>
                            </div>
                            <div>
                                <p className="mb-1.5 font-semibold text-ink-soft">Missing ({result.missing.length})</p>
                                <div className="flex flex-wrap gap-1">{result.missing.length ? result.missing.map((k) => <span key={k} className="chip text-rose-ink">{k}</span>) : <span className="text-ink-soft">Nothing missing</span>}</div>
                            </div>
                        </div>
                        <p className="mt-4 text-[10px] text-ink-soft">Estimates from keyword and format rules, not any employer&apos;s actual scoring.</p>
                    </>
                ) : (
                    <p className="text-sm text-ink-soft">Add a job description with recognizable skills to see results.</p>
                )}
            </div>
        </div>
    );
}

// ---------- Content ----------

const STEPS: { icon: IconName; title: string; text: string }[] = [
    { icon: "user", title: "Tell us where you are", text: "A five-minute onboarding captures your studies, target role, skills and the opportunities you want." },
    { icon: "map", title: "Get your roadmap", text: "A ten-stage plan with exactly one next step, so you never wonder what to do." },
    { icon: "sprout", title: "Forge your skills", text: "Close gaps with projects, sharpen your resume against real postings and rehearse interviews." },
    { icon: "trophy", title: "Land the role", text: "Track every application, follow up on time and watch your readiness climb." },
];

const AUDIENCES: { icon: IconName; title: string; text: string }[] = [
    { icon: "graduation", title: "Undergraduates", text: "First internships, first resume, first interviews, with a clear plan from year one." },
    { icon: "book", title: "Master's & PhD students", text: "Translate research into industry skills and stories employers understand." },
    { icon: "compass", title: "International students", text: "Guidance that isn't tied to one country, for wherever you want to build your career." },
    { icon: "flag", title: "Recent graduates", text: "Turn the months after graduation into a focused, measurable search." },
    { icon: "briefcase", title: "Early-career professionals", text: "Change roles or level up with a skill plan and an organized pipeline." },
    { icon: "refresh", title: "Career changers", text: "Map what you already know onto a new field and fill the gaps deliberately." },
];

const FAQ = [
    { q: "What is CareerForge?", a: "A career workspace that connects everything in your job search: a personal roadmap, an application tracker, resume analysis, skill-gap planning, interview practice and Stoic reflections. Every part shares the same data, so progress in one place shows up everywhere." },
    { q: "Does it work outside the United States?", a: "Yes. Roadmaps, resume analysis, skill planning and interview practice work for any job market. Worldwide job discovery is on the way and will cover companies hiring across many countries." },
    { q: "Is Forger an AI?", a: "Forger, the assistant inside CareerForge, currently understands a fixed set of commands about your saved data. The full AI mentor, with natural conversation and personalized coaching, is incoming. We'll always label which answers come from AI." },
    { q: "How are resume scores calculated?", a: "Keyword match compares known skills in a job description with your resume; format checks are 11 transparent rules worth 100 points. They're estimates to guide your edits. No tool can promise how a specific employer will score you." },
    { q: "Will CareerForge find jobs for me?", a: "Job discovery from legitimate company job boards is in development. We will never show fabricated listings, and every listing will link to its original source." },
    { q: "Can I use it on my phone?", a: "Yes. Every page works on phones, tablets and desktops, in light and dark themes." },
];

// ---------- Stoic section: a new reflection on every visit ----------

function StoicSection() {
    const [r, setR] = useState<Reflection | null>(null);
    const pick = (avoid?: string) => {
        const pool = REFLECTIONS.filter((x) => x.kind !== "reflection" && x.id !== avoid);
        return pool[Math.floor(Math.random() * pool.length)];
    };
    // Chosen in the browser after mount, so every refresh brings a different quote.
    useEffect(() => {
        const id = requestAnimationFrame(() => setR(pick()));
        return () => cancelAnimationFrame(id);
    }, []);

    return (
        <section id="reflection" className="relative overflow-hidden border-y border-line py-28">
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                <div className="absolute left-1/2 top-1/2 h-[36rem] w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-accent/15 via-accent-2/10 to-transparent blur-3xl" />
                {Array.from({ length: 18 }, (_, i) => (
                    <span key={i} className="ember absolute bottom-0 h-1 w-1 rounded-full bg-accent" style={{ left: `${5 + ((i * 53) % 90)}%`, animationDelay: `${(i * 0.7) % 6}s`, animationDuration: `${6 + (i % 5)}s` }} />
                ))}
            </div>
            <div className="relative mx-auto max-w-4xl px-5 text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-accent/30 bg-accent/10 text-accent-ink shadow-[0_0_40px_-10px_var(--accent)]"><Icon name="feather" className="h-6 w-6" /></span>
                <p className="eyebrow mt-6">Stoic wisdom for the search</p>
                <div className="min-h-[14rem]">
                    {r && (
                        <figure key={r.id} style={{ animation: "rise 0.7s cubic-bezier(0.2,0.8,0.2,1) both" }}>
                            <blockquote className="mt-6 text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
                                <span className="text-gradient">“</span>{r.text}<span className="text-gradient">”</span>
                            </blockquote>
                            <figcaption className="mt-6 flex flex-wrap items-center justify-center gap-2 text-sm text-ink-soft">
                                <span className="chip">{THEME_LABELS[r.theme]}</span>
                                {r.kind === "paraphrase" && <span className="chip">Paraphrase</span>}
                                <span>{citation(r)}</span>
                            </figcaption>
                            <p className="mx-auto mt-6 max-w-xl text-ink-soft">{r.application}</p>
                        </figure>
                    )}
                </div>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                    <button className="btn btn-secondary" onClick={() => setR(pick(r?.id))}><Icon name="refresh" className="h-4 w-4" /> Another reflection</button>
                    <Link href="/reflections" className="btn btn-ghost">Explore all reflections <Icon name="arrowRight" className="h-4 w-4" /></Link>
                </div>
            </div>
        </section>
    );
}

// ---------- Forger launcher (right side) ----------

function ForgerLauncher() {
    const [open, setOpen] = useState(false);
    return (
        <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
            {open && (
                <div className="glass w-72 rounded-2xl p-5 shadow-[var(--shadow-lift)] motion-safe:animate-pop" role="dialog" aria-label="Forger, AI mentor">
                    <div className="flex items-center justify-between">
                        <p className="flex items-center gap-2 font-semibold"><BrandMark className="h-6 w-6 text-ink" /> Forger</p>
                        <span className="chip border-gold/50 text-gold-ink">Incoming</span>
                    </div>
                    <p className="mt-3 text-sm text-ink-soft">Your AI career mentor is being forged: personal coaching from your real profile, resumes and applications.</p>
                    <a href="#forger" onClick={() => setOpen(false)} className="btn btn-secondary btn-sm mt-4 w-full">Learn about Forger</a>
                </div>
            )}
            <button
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                aria-label={open ? "Close Forger" : "Open Forger, AI mentor (incoming)"}
                className="glass relative grid h-14 w-14 place-items-center rounded-full shadow-[var(--shadow-lift),0_0_30px_-8px_var(--accent)] transition hover:scale-105"
            >
                <span className="pulse-core absolute inset-0 rounded-full border border-accent/40" aria-hidden="true" />
                <BrandMark className="h-8 w-8 text-ink" />
            </button>
        </div>
    );
}

export function LandingView() {
    return (
        <div className="overflow-x-clip">
            <header className="glass sticky top-0 z-40 border-x-0 border-t-0">
                <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3" aria-label="Primary">
                    <Logo />
                    <div className="hidden items-center gap-6 text-sm text-ink-soft md:flex">
                        <a href="#how" className="transition hover:text-ink">How it works</a>
                        <a href="#features" className="transition hover:text-ink">Features</a>
                        <a href="#global" className="transition hover:text-ink">Worldwide</a>
                        <a href="#forger" className="transition hover:text-ink">Forger</a>
                        <a href="#faq" className="transition hover:text-ink">FAQ</a>
                    </div>
                    <div className="flex items-center gap-1">
                        <ThemeToggle />
                        <PrimaryCta className="btn-sm" />
                    </div>
                </nav>
            </header>

            <main id="main">
                {/* Hero */}
                <section className="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-24 pt-16 lg:grid-cols-[1.05fr_1fr] lg:pt-24">
                    <div className="motion-safe:animate-rise">
                        <HeroGreeting />
                        <h1 className="text-5xl font-bold leading-[1.04] tracking-tight sm:text-6xl lg:text-7xl">
                            Forge a career that&apos;s <span className="text-gradient">unbreakable.</span>
                        </h1>
                        <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
                            CareerForge turns the job search into a clear, measurable journey: a personal roadmap, an application tracker that keeps itself in sync, resume analysis, skill-gap planning and interview practice. Every number comes from what you actually do.
                        </p>
                        <div className="mt-8 flex flex-wrap items-center gap-3">
                            <PrimaryCta />
                            <a href="#demo" className="btn btn-secondary">Try the resume analyzer</a>
                        </div>
                        <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-soft">
                            {["Roadmap", "Tracker", "Resume analysis", "Skill plans", "Interview prep"].map((t) => (
                                <li key={t} className="flex items-center gap-1.5"><Icon name="check" className="h-4 w-4 text-success" />{t}</li>
                            ))}
                        </ul>
                    </div>
                    <div className="motion-safe:animate-[rise_0.8s_0.2s_both]"><HeroScene /></div>
                </section>

                {/* Product preview */}
                <section className="mx-auto max-w-6xl px-5 pb-24">
                    <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.1fr]">
                        <SectionHead eyebrow="One workspace" title="See where you stand," accent="and what's next." text="Your dashboard connects every part of your search: readiness, pipeline, reminders and one recommended next step, recalculated the moment anything changes." />
                        <DemoDashboard />
                    </div>
                </section>

                {/* How it works */}
                <section id="how" className="border-y border-line bg-surface/40 py-24">
                    <div className="mx-auto max-w-6xl px-5">
                        <SectionHead eyebrow="How it works" title="Four steps from" accent="uncertain to hired." center />
                        <ol className="relative mt-14 grid gap-8 md:grid-cols-4">
                            <div className="absolute left-[12%] right-[12%] top-7 hidden h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent md:block" aria-hidden="true" />
                            {STEPS.map((s, i) => (
                                <li key={s.title} className="relative text-center">
                                    <Tilt max={16} glare={false} className="mx-auto w-fit">
                                        <span className="glass relative grid h-14 w-14 place-items-center rounded-2xl text-accent-ink shadow-[0_10px_30px_-12px_var(--accent)]">
                                            <Icon name={s.icon} className="h-6 w-6" />
                                            <span className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-accent text-[11px] font-bold text-on-accent">{i + 1}</span>
                                        </span>
                                    </Tilt>
                                    <h3 className="mt-5 font-semibold">{s.title}</h3>
                                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">{s.text}</p>
                                </li>
                            ))}
                        </ol>
                    </div>
                </section>

                {/* Feature explorer */}
                <section id="features" className="py-24">
                    <div className="mx-auto max-w-6xl px-5">
                        <div className="flex flex-wrap items-end justify-between gap-4">
                            <SectionHead eyebrow="What's inside" title="Five tools," accent="one connected journey." />
                            <p className="max-w-sm text-sm text-ink-soft">Pick a tool to see it in action. Everything shares the same data, so progress in one shows up everywhere.</p>
                        </div>
                        <FeatureExplorer />
                    </div>
                </section>

                {/* Compact live demo */}
                <section id="demo" className="border-y border-line bg-surface/40 py-20">
                    <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 lg:grid-cols-[0.8fr_1.2fr]">
                        <SectionHead eyebrow="Try it now" title="Resume vs. job," accent="in seconds." text="The same engine used in the app. Results update as you type." />
                        <ResumeDemo />
                    </div>
                </section>

                {/* Worldwide */}
                <section id="global" className="py-24">
                    <div className="mx-auto max-w-6xl px-5">
                        <SectionHead eyebrow="Built for students everywhere" title="Questions from every corner of the world," accent="answered." text="Students from Lagos to Tokyo face the same hard questions. Spin the globe to see what they ask, and how CareerForge helps." />
                        <div className="mt-12"><Globe /></div>
                    </div>
                </section>

                {/* Mission */}
                <section id="mission" className="relative overflow-hidden border-y border-line bg-surface/40 py-24">
                    <div className="pointer-events-none absolute -left-40 top-0 h-96 w-96 rounded-full bg-accent/10 blur-3xl" aria-hidden="true" />
                    <div className="relative mx-auto grid max-w-6xl gap-12 px-5 lg:grid-cols-[1.1fr_1fr] lg:items-center">
                        <div>
                            <p className="eyebrow mb-3">What we stand for</p>
                            <h2 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
                                Talent is everywhere. <span className="text-gradient">Opportunity should be too.</span>
                            </h2>
                            <p className="mt-6 text-lg leading-relaxed text-ink-soft">
                                We believe everyone deserves to use their skills wherever they want to build a life, regardless of the country they were born in, the school they attended or the connections they started with. Where you come from shouldn&apos;t decide how far your ability can take you.
                            </p>
                            <p className="mt-4 text-lg leading-relaxed text-ink-soft">
                                That&apos;s why CareerForge isn&apos;t built for one market. Your roadmap, your skills and your preparation travel with you. We stand by that.
                            </p>
                        </div>
                        <ul className="grid gap-4 sm:grid-cols-2">
                            {([
                                ["compass", "Work where you choose", "Your skills should open doors in any city, any country, any industry."],
                                ["target", "Merit over origin", "We help you prove what you can do, because ability shouldn't need permission."],
                                ["lock", "Honest by design", "Real progress, explained scores and no fabricated listings, ever."],
                                ["sprout", "Growth for everyone", "From a first internship to a career change, nobody is too early or too late."],
                            ] as [IconName, string, string][]).map(([icon, t, d]) => (
                                <li key={t}>
                                    <Tilt max={10} className="h-full rounded-2xl">
                                        <div className="card h-full p-5">
                                            <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent/15 text-accent-ink"><Icon name={icon} className="h-5 w-5" /></span>
                                            <p className="mt-4 font-semibold">{t}</p>
                                            <p className="mt-1 text-sm text-ink-soft">{d}</p>
                                        </div>
                                    </Tilt>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                {/* Who it's for */}
                <section id="audience" className="py-24">
                    <div className="mx-auto max-w-6xl px-5">
                        <SectionHead eyebrow="Who it's for" title="Wherever you are in your journey," accent="start here." center />
                        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {AUDIENCES.map((a) => (
                                <li key={a.title}>
                                    <Tilt className="h-full rounded-2xl">
                                        <div className="card card-hover flex h-full gap-4 p-5">
                                            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-surface-2 text-accent-ink"><Icon name={a.icon} className="h-5 w-5" /></span>
                                            <div>
                                                <p className="font-semibold">{a.title}</p>
                                                <p className="mt-1 text-sm text-ink-soft">{a.text}</p>
                                            </div>
                                        </div>
                                    </Tilt>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                {/* Forger */}
                <section id="forger" className="border-y border-line bg-surface/40 py-24">
                    <div className="mx-auto grid max-w-6xl gap-12 px-5 lg:grid-cols-2 lg:items-center">
                        <div>
                            <span className="chip mb-4 border-gold/50 text-gold-ink">Incoming</span>
                            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Meet <span className="text-gradient">Forger</span>, your AI career mentor.</h2>
                            <p className="mt-4 text-lg leading-relaxed text-ink-soft">Forger will work from your real profile, resumes and applications: explaining gaps, suggesting projects, preparing you for specific interviews and keeping you accountable.</p>
                            <ul className="mt-6 space-y-3 text-sm">
                                {["Remembers your goals so you never repeat yourself", "Never invents jobs, qualifications or outcomes", "Asks before taking any action on your behalf"].map((t) => (
                                    <li key={t} className="flex items-center gap-2.5"><span className="grid h-5 w-5 place-items-center rounded-full bg-accent/15 text-accent-ink"><Icon name="check" className="h-3 w-3" /></span>{t}</li>
                                ))}
                            </ul>
                            <p className="mt-6 text-sm text-ink-soft">Today, Forger already answers commands about your progress inside the app. Press Ctrl K anywhere in your workspace.</p>
                        </div>
                        <Tilt className="rounded-2xl lg:justify-self-end">
                            <div className="card w-full max-w-md space-y-3 p-6" aria-label="Concept preview of a Forger conversation, not a working feature">
                                <div className="flex items-center justify-between border-b border-line pb-3">
                                    <p className="flex items-center gap-2 text-sm font-semibold"><BrandMark className="h-6 w-6 text-ink" /> Forger</p>
                                    <span className="text-[10px] uppercase tracking-[0.14em] text-ink-soft">Concept preview</span>
                                </div>
                                <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-accent/20 px-4 py-2.5 text-sm">What should I focus on this week?</div>
                                <div className="max-w-[90%] rounded-2xl rounded-bl-md bg-surface-2 px-4 py-3 text-sm leading-relaxed">
                                    You have an interview stage open and two core skills still missing for your target role. I&apos;d suggest three practice questions and one small project milestone. Want me to add them to your weekly goals?
                                </div>
                                <div className="flex gap-2 pt-1"><span className="chip">Add to goals</span><span className="chip">Show questions</span></div>
                                <p className="text-[11px] text-ink-soft">Illustrative only. Not generated by an AI model.</p>
                            </div>
                        </Tilt>
                    </div>
                </section>

                <StoicSection />

                {/* FAQ */}
                <section id="faq" className="py-24">
                    <div className="mx-auto max-w-3xl px-5">
                        <SectionHead eyebrow="FAQ" title="Questions," accent="answered." center />
                        <div className="mt-10 space-y-3">
                            {FAQ.map((f) => (
                                <Expandable key={f.q} title={f.q}><p className="leading-relaxed text-ink-soft">{f.a}</p></Expandable>
                            ))}
                        </div>
                    </div>
                </section>

                {/* CTA */}
                <section className="mx-auto max-w-6xl px-5 pb-24">
                    <Tilt max={4} className="rounded-3xl">
                        <div className="relative overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-surface to-surface-2 p-10 text-center sm:p-16">
                            <div className="pointer-events-none absolute left-1/2 top-0 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-accent/20 blur-3xl" aria-hidden="true" />
                            <BrandMark className="relative mx-auto h-16 w-16 text-ink" />
                            <h2 className="relative mt-6 text-3xl font-bold tracking-tight sm:text-5xl">Every great career is <span className="text-gradient">forged, not found.</span></h2>
                            <p className="relative mx-auto mt-4 max-w-lg text-ink-soft">Five minutes of onboarding gives you a personal roadmap and a clear first move.</p>
                            <div className="relative mt-8 flex justify-center"><PrimaryCta /></div>
                        </div>
                    </Tilt>
                </section>
            </main>

            <footer className="border-t border-line">
                <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
                    <div>
                        <Logo />
                        <p className="mt-3 max-w-xs text-sm text-ink-soft">A career workspace for students and early-career professionals, everywhere in the world.</p>
                    </div>
                    {([
                        ["Product", [["How it works", "#how"], ["Features", "#features"], ["Forger", "#forger"], ["FAQ", "#faq"]]],
                        ["Resources", [["Career Center", "/career-center"], ["Reflections", "/reflections"], ["Interview prep", "/interview"]]],
                        ["Company", [["Our mission", "#mission"], ["Privacy", "/privacy"], ["Accessibility", "/accessibility"]]],
                    ] as [string, [string, string][]][]).map(([title, links]) => (
                        <nav key={title} aria-label={title}>
                            <p className="text-sm font-semibold">{title}</p>
                            <ul className="mt-3 space-y-2 text-sm text-ink-soft">
                                {links.map(([l, href]) => <li key={l}>{href.startsWith("#") ? <a href={href} className="hover:text-ink">{l}</a> : <Link href={href} className="hover:text-ink">{l}</Link>}</li>)}
                            </ul>
                        </nav>
                    ))}
                </div>
                <div className="border-t border-line py-5 text-center text-xs text-ink-soft">© {new Date().getFullYear()} CareerForge</div>
            </footer>

            <ForgerLauncher />
        </div>
    );
}
