"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { Icon, type IconName } from "../ui/Icon";

// "Forge your career": a small original interactive game that previews what CareerForge
// helps you build. Pick a level, strike the anvil while the heat marker is in the
// hot zone, and watch your character upgrade. You can't fail; perfect strikes earn a bonus.

type Stat = "Skills" | "Resume" | "Network" | "Confidence";
const STATS: Stat[] = ["Skills", "Resume", "Network", "Confidence"];

type Level = {
    id: string;
    name: string;
    icon: IconName;
    title: string; // character title after completing
    gains: Partial<Record<Stat, number>>;
    unlock: string;
    blurb: string;
};

const LEVELS: Level[] = [
    { id: "profile", name: "Profile", icon: "compass", title: "Explorer", gains: { Confidence: 15, Network: 5 }, unlock: "Personal roadmap", blurb: "You set a target role. A ten-stage roadmap appears with one clear next step." },
    { id: "resume", name: "Resume", icon: "file", title: "Applicant", gains: { Resume: 40, Confidence: 5 }, unlock: "Resume analysis", blurb: "Your resume is measured against real postings, and missing keywords get fixed." },
    { id: "skills", name: "Skills", icon: "sprout", title: "Builder", gains: { Skills: 45, Resume: 10 }, unlock: "Project lab", blurb: "Skill gaps become portfolio projects you can demo and discuss." },
    { id: "interview", name: "Interview", icon: "mic", title: "Contender", gains: { Confidence: 35, Network: 25 }, unlock: "Interview prep", blurb: "STAR stories practiced, follow-ups on time, and recruiters remember you." },
    { id: "offer", name: "Offer", icon: "trophy", title: "Hired", gains: { Skills: 15, Resume: 15, Network: 20, Confidence: 25 }, unlock: "Offer in hand", blurb: "Everything you forged comes together. You land the role." },
];

const PERFECT_BONUS = 5;
const ZONE = { from: 0.62, to: 0.8 }; // hot zone on the heat bar

type Result = { level: number; perfect: boolean };

function Avatar({ level, flash }: { level: number; flash: boolean }) {
    // level = number of completed levels (0..5); gear appears as you progress
    return (
        <svg viewBox="0 0 120 140" className="h-36 w-32" aria-hidden="true">
            <defs>
                <radialGradient id="aura"><stop offset="0" stopColor="var(--color-accent-2)" stopOpacity="0.6" /><stop offset="1" stopColor="var(--color-accent-2)" stopOpacity="0" /></radialGradient>
                <linearGradient id="suit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--color-accent)" /><stop offset="1" stopColor="var(--color-accent-2)" /></linearGradient>
            </defs>
            {/* aura grows with level */}
            <circle cx="60" cy="72" r={30 + level * 7} fill="url(#aura)" opacity={0.15 + level * 0.14} className={level >= 5 ? "pulse-core" : ""} />
            {level >= 5 && <circle cx="60" cy="72" r="58" fill="none" stroke="var(--color-accent-2)" strokeOpacity="0.5" strokeDasharray="4 6" className="spin-slow" />}
            {/* body */}
            <ellipse cx="60" cy="132" rx="30" ry="5" fill="#000" opacity="0.25" />
            <path d="M34 128c0-22 11-36 26-36s26 14 26 36z" fill={level >= 1 ? "url(#suit)" : "var(--color-surface-3)"} style={{ transition: "fill 0.4s" }} />
            {level >= 3 && <path d="M52 94l8 10 8-10" fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="2.5" strokeLinecap="round" />}
            {/* head */}
            <circle cx="60" cy="70" r="17" fill="#f1c9a5" />
            <path d="M43 66c2-12 10-17 17-17s16 5 17 15c-6-4-12-5-17-5s-12 2-17 7z" fill="#2b2140" />
            <circle cx="54" cy="71" r="1.8" fill="#1e1a2e" /><circle cx="66" cy="71" r="1.8" fill="#1e1a2e" />
            <path d={level >= 4 ? "M54 78q6 5 12 0" : "M55 78q5 2.5 10 0"} fill="none" stroke="#1e1a2e" strokeWidth="1.6" strokeLinecap="round" />
            {/* gear by level */}
            {level >= 2 && (
                <g style={{ animation: "pop 0.4s ease-out both" }}>
                    <rect x="84" y="102" width="16" height="20" rx="2" fill="var(--color-surface)" stroke="var(--color-accent)" strokeWidth="1.5" transform="rotate(10 92 112)" />
                    <path d="M87 108h9M87 112h9M87 116h6" stroke="var(--color-accent)" strokeWidth="1.2" transform="rotate(10 92 112)" />
                </g>
            )}
            {level >= 3 && (
                <g style={{ animation: "pop 0.4s ease-out both" }}>
                    <line x1="24" y1="122" x2="38" y2="94" stroke="var(--color-ink-soft)" strokeWidth="3.5" strokeLinecap="round" />
                    <rect x="28" y="84" width="20" height="9" rx="2" fill="var(--color-ink-soft)" transform="rotate(-25 38 88)" />
                </g>
            )}
            {level >= 4 && <path d="M60 108l2.4 4.9 5.4.8-3.9 3.8.9 5.3-4.8-2.5-4.8 2.5.9-5.3-3.9-3.8 5.4-.8z" fill="#ffd257" style={{ animation: "pop 0.4s ease-out both" }} />}
            {level >= 5 && (
                <g style={{ animation: "pop 0.5s ease-out both" }}>
                    <path d="M48 40h24l-3 10H51z" fill="#ffd257" />
                    <path d="M48 40l4-8 8 6 8-6 4 8" fill="#ffd257" />
                </g>
            )}
            {flash && <circle cx="60" cy="80" r="50" fill="#fff" opacity="0.35" style={{ animation: "boot-out 0.5s ease-out forwards" }} />}
        </svg>
    );
}

export function CareerQuest() {
    const reduce = useReducedMotion();
    const [done, setDone] = useState<Result[]>([]);
    const [selected, setSelected] = useState(0);
    const [last, setLast] = useState<Result | null>(null);
    const [flash, setFlash] = useState(false);
    const doneRef = useRef(done);
    const selectedRef = useRef(selected);
    const heatRef = useRef(0);
    const markerRef = useRef<HTMLDivElement>(null);
    const rootRef = useRef<HTMLDivElement>(null);
    const visible = useRef(true);
    useEffect(() => { doneRef.current = done; selectedRef.current = selected; }, [done, selected]);

    const completed = done.length;
    const levelDone = (i: number) => done.some((d) => d.level === i);
    const unlocked = (i: number) => i <= completed;
    const stats = STATS.reduce((acc, st) => {
        acc[st] = Math.min(100, done.reduce((n, d) => n + (LEVELS[d.level].gains[st] ?? 0) + (d.perfect ? PERFECT_BONUS : 0), 10));
        return acc;
    }, {} as Record<Stat, number>);
    const title = completed === 0 ? "Student" : LEVELS[completed - 1].title;
    const xp = done.reduce((n, d) => n + 100 + (d.perfect ? 25 : 0), 0);

    const strike = () => {
        const i = selectedRef.current;
        if (doneRef.current.some((d) => d.level === i) || i > doneRef.current.length) return;
        const h = heatRef.current;
        const perfect = h >= ZONE.from && h <= ZONE.to;
        const r = { level: i, perfect };
        setDone((d) => [...d, r]);
        setLast(r);
        setFlash(true);
        setTimeout(() => setFlash(false), 500);
        if (i + 1 < LEVELS.length) setTimeout(() => setSelected(i + 1), 900);
    };

    // Game loop: sweeps the heat marker. The game only advances when the player strikes.
    useEffect(() => {
        const t0 = performance.now();
        let raf = 0;
        const tick = (now: number) => {
            const phase = ((now - t0) / 1400) % 2;
            const h = reduce ? 0.71 : phase < 1 ? phase : 2 - phase; // ping-pong
            heatRef.current = h;
            // move the marker without re-rendering React (smooth, cheap)
            if (visible.current && markerRef.current) markerRef.current.style.transform = `translateX(${h * 100}%)`;

            raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        const io = new IntersectionObserver(([e]) => { visible.current = e.isIntersecting; });
        if (rootRef.current) io.observe(rootRef.current);
        return () => { cancelAnimationFrame(raf); io.disconnect(); };
    }, [reduce]);

    const choose = (i: number) => { if (unlocked(i)) setSelected(i); };
    const reset = () => { setDone([]); setLast(null); setSelected(0); };

    const lv = LEVELS[selected];
    const selDone = levelDone(selected);
    const selResult = done.find((d) => d.level === selected);

    return (
        <div
            ref={rootRef}
            className="glass overflow-hidden rounded-3xl shadow-[var(--shadow-lift)]"
            onKeyDown={(e) => {
                if (e.code === "Space" && (e.target as HTMLElement).tagName !== "BUTTON") { e.preventDefault(); strike(); }
            }}
        >
            {/* header */}
            <div className="flex items-center justify-between px-5 pt-4">
                <p className="text-sm font-semibold">Forge your career</p>
                <button onClick={reset} className="btn btn-ghost btn-sm -mr-2" aria-label="Restart the game"><Icon name="refresh" className="h-3.5 w-3.5" /> Restart</button>
            </div>

            {/* character + stats */}
            <div className="grid grid-cols-[auto_1fr] items-center gap-4 px-5 pt-2">
                <div className="relative">
                    <Avatar level={completed} flash={flash} />
                </div>
                <div>
                    <p className="text-xs text-ink-soft">Level {completed} · {xp} XP</p>
                    <p key={title} className="text-2xl font-bold tracking-tight" style={{ animation: "pop 0.4s ease-out both" }}>{title}</p>
                    <div className="mt-3 space-y-1.5">
                        {STATS.map((st) => (
                            <div key={st} className="grid grid-cols-[5.5rem_1fr_2rem] items-center gap-2 text-[11px]">
                                <span className="text-ink-soft">{st}</span>
                                <span className="h-1.5 overflow-hidden rounded-full bg-surface-3">
                                    <span className="block h-full rounded-full bg-gradient-to-r from-accent to-accent-2 transition-[width] duration-700 ease-out" style={{ width: `${stats[st]}%` }} />
                                </span>
                                <span className="text-right font-semibold tabular-nums">{stats[st]}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* level select */}
            <div className="relative mx-5 mt-4">
                <div className="absolute left-5 right-5 top-5 h-0.5 rounded-full bg-surface-3" aria-hidden="true" />
                <div className="absolute left-5 top-5 h-0.5 rounded-full bg-gradient-to-r from-accent to-accent-2 transition-[width] duration-700" style={{ width: `calc((100% - 2.5rem) * ${Math.min(1, completed / (LEVELS.length - 1))})` }} aria-hidden="true" />
                <ol className="relative flex justify-between" aria-label="Levels">
                    {LEVELS.map((l, i) => {
                        const isDone = levelDone(i), open = unlocked(i), on = i === selected;
                        return (
                            <li key={l.id} className="flex flex-col items-center gap-1">
                                <button
                                    onClick={() => choose(i)}
                                    disabled={!open}
                                    aria-current={on ? "step" : undefined}
                                    aria-label={`Level ${i + 1}: ${l.name}${isDone ? " (complete)" : open ? "" : " (locked)"}`}
                                    className={`relative grid h-10 w-10 place-items-center rounded-xl border transition-all duration-300 ${
                                        isDone ? "border-transparent bg-gradient-to-br from-accent to-accent-2 text-white shadow-[0_6px_18px_-6px_var(--accent)]"
                                            : open ? "border-accent bg-surface text-accent-ink" : "border-line bg-surface-2 text-ink-soft/50"
                                    } ${on ? "scale-110 ring-4 ring-accent/20" : "hover:scale-105"} disabled:cursor-not-allowed`}
                                >
                                    <Icon name={open ? l.icon : "lock"} className="h-4 w-4" />
                                    {last?.level === i && last.perfect && <span className="absolute -right-1.5 -top-1.5 grid h-4 w-4 place-items-center rounded-full bg-[#ffd257] text-[9px] text-[#3a2a00]">★</span>}
                                </button>
                                <span className={`text-[10px] font-semibold ${on ? "text-ink" : "text-ink-soft"}`}>{l.name}</span>
                            </li>
                        );
                    })}
                </ol>
            </div>

            {/* action / result area */}
            <div className="mt-4 border-t border-line bg-surface/50 px-5 py-4" aria-live="polite">
                {!selDone ? (
                    <div>
                        <div className="flex items-baseline justify-between">
                            <p className="font-semibold">Level {selected + 1}: {lv.name}</p>
                            <p className="text-[11px] text-ink-soft">Strike in the hot zone for a bonus</p>
                        </div>
                        <div className="mt-3 flex items-center gap-3">
                            <div className="relative h-4 flex-1 overflow-hidden rounded-full bg-surface-3" aria-hidden="true">
                                <div className="absolute inset-y-0 left-0 w-full bg-gradient-to-r from-accent/30 via-accent/60 to-accent-2/40" />
                                <div className="absolute inset-y-0 rounded-full bg-[#ffd257]/70 shadow-[0_0_12px_#ffd257]" style={{ left: `${ZONE.from * 100}%`, width: `${(ZONE.to - ZONE.from) * 100}%` }} />
                                <div ref={markerRef} className="absolute inset-y-[-2px] left-0 w-full will-change-transform" style={{ transform: "translateX(0%)" }}>
                                    <span className="absolute inset-y-0 -left-[3px] w-1.5 rounded-full bg-ink shadow-[0_0_8px_var(--accent)] dark:bg-white dark:shadow-[0_0_10px_#fff]" />
                                </div>
                            </div>
                            <button onClick={() => strike()} className="btn btn-primary btn-sm shrink-0" aria-label={`Strike to forge level ${selected + 1}, ${lv.name}`}>
                                <Icon name="target" className="h-4 w-4" /> Strike
                            </button>
                        </div>
                        <p className="mt-2 text-xs text-ink-soft">{lv.blurb}</p>
                    </div>
                ) : (
                    <div key={selected} className="flex items-start gap-3" style={{ animation: "rise 0.4s ease-out both" }}>
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent-ink"><Icon name={lv.icon} className="h-5 w-5" /></span>
                        <div className="min-w-0 flex-1">
                            <p className="font-semibold">
                                {selResult?.perfect ? "Perfect forge! " : "Forged! "}
                                <span className="text-ink-soft">You&apos;re now a {lv.title}.</span>
                            </p>
                            <p className="mt-0.5 text-xs text-ink-soft">{lv.blurb}</p>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                                <span className="chip text-[11px] text-accent-ink"><Icon name="check" className="h-3 w-3" /> Unlocked: {lv.unlock}</span>
                                {Object.entries(lv.gains).map(([k, v]) => <span key={k} className="chip text-[11px]">+{(v ?? 0) + (selResult?.perfect ? PERFECT_BONUS : 0)} {k}</span>)}
                            </div>
                            {completed === LEVELS.length && <p className="mt-2 text-xs font-semibold text-success">All levels forged. That&apos;s the journey CareerForge walks with you, for real.</p>}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
