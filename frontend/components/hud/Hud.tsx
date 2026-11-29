"use client";

import { useEffect, useState, type ReactNode } from "react";
import { levelInfo, xpBreakdown } from "@/lib/selectors";
import { useDerived } from "@/lib/store/StoreProvider";

/** Reactor-style progress core: rotating tick rings around a glowing progress arc. */
export function ArcCore({ value, size = 200, label, children }: { value: number; size?: number; label: string; children?: ReactNode }) {
    const v = Math.max(0, Math.min(100, value));
    const c = size / 2;
    const rArc = size * 0.36;
    const circ = 2 * Math.PI * rArc;
    const ticks = 72;
    return (
        <div className="relative inline-grid place-items-center" style={{ width: size, height: size }} role="img" aria-label={`${label}: ${Math.round(v)}%`}>
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className="overflow-visible">
                <defs>
                    <linearGradient id="arc-grad" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="var(--hud)" />
                        <stop offset="100%" stopColor="var(--color-accent)" />
                    </linearGradient>
                    <radialGradient id="core-grad">
                        <stop offset="0%" stopColor="var(--hud)" stopOpacity="0.35" />
                        <stop offset="70%" stopColor="var(--color-accent)" stopOpacity="0.08" />
                        <stop offset="100%" stopColor="transparent" stopOpacity="0" />
                    </radialGradient>
                </defs>
                {/* outer tick ring */}
                <g className="spin-slow">
                    {Array.from({ length: ticks }, (_, i) => {
                        const a = (i / ticks) * Math.PI * 2;
                        const long = i % 6 === 0;
                        const r1 = size * 0.47, r2 = size * (long ? 0.43 : 0.45);
                        return <line key={i} x1={c + r1 * Math.cos(a)} y1={c + r1 * Math.sin(a)} x2={c + r2 * Math.cos(a)} y2={c + r2 * Math.sin(a)} stroke="var(--hud)" strokeOpacity={long ? 0.7 : 0.25} strokeWidth={long ? 1.6 : 1} />;
                    })}
                </g>
                {/* dashed counter-rotating ring */}
                <circle className="spin-rev" cx={c} cy={c} r={size * 0.41} fill="none" stroke="var(--color-accent)" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="2 7 14 7" />
                {/* track + progress arc */}
                <circle cx={c} cy={c} r={rArc} fill="none" stroke="var(--color-surface-3)" strokeWidth="7" />
                <circle cx={c} cy={c} r={rArc} fill="none" stroke="url(#arc-grad)" strokeWidth="7" strokeLinecap="round"
                    strokeDasharray={circ} strokeDashoffset={circ * (1 - v / 100)} transform={`rotate(-90 ${c} ${c})`}
                    style={{ transition: "stroke-dashoffset 1.4s cubic-bezier(0.2,0.8,0.2,1)", filter: "drop-shadow(0 0 6px var(--hud))" }} />
                {/* inner core */}
                <circle className="pulse-core" cx={c} cy={c} r={size * 0.3} fill="url(#core-grad)" />
                <circle cx={c} cy={c} r={size * 0.27} fill="none" stroke="var(--hud)" strokeOpacity="0.15" />
            </svg>
            <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
        </div>
    );
}

/** Reveals text character by character. Shows everything at once with reduced motion. */
export function useTypewriter(text: string, speed = 18) {
    const [count, setCount] = useState(0);
    useEffect(() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("reduce-motion");
        let i = 0;
        let id: ReturnType<typeof setInterval> | undefined;
        const start = requestAnimationFrame(() => {
            if (reduce) return setCount(text.length);
            setCount(0);
            id = setInterval(() => {
                i += 2;
                setCount(Math.min(i, text.length));
                if (i >= text.length && id) clearInterval(id);
            }, speed);
        });
        return () => {
            cancelAnimationFrame(start);
            if (id) clearInterval(id);
        };
    }, [text, speed]);
    return { shown: text.slice(0, count), done: count >= text.length };
}

const BOOT_LINES = ["Initializing CareerForge core", "Loading career profile", "Syncing roadmap telemetry", "Forge assistant online"];

/** A ~1.5s intro once per browser session. Never blocks clicks (pointer-events: none). */
export function BootSequence() {
    // Mounted only after hydration (see AppShell), so reading storage here is safe.
    const [show] = useState(() => {
        try {
            return !sessionStorage.getItem("cf-booted") && document.documentElement.classList.contains("hud") && document.documentElement.classList.contains("dark");
        } catch {
            return false;
        }
    });
    useEffect(() => {
        try { sessionStorage.setItem("cf-booted", "1"); } catch { /* ignore */ }
    }, []);
    if (!show) return null;
    return (
        <div className="pointer-events-none fixed inset-0 z-[95] grid place-items-center bg-canvas/95 backdrop-blur" style={{ animation: "boot-out 0.5s ease-in 1.7s forwards" }} aria-hidden="true">
            <div className="w-72 font-mono text-xs">
                <div className="mb-4 h-px w-full overflow-hidden bg-surface-3"><div className="h-full bg-[var(--hud)] shadow-[0_0_8px_var(--hud)]" style={{ animation: "grow 1.5s cubic-bezier(0.6,0,0.2,1) both" }} /></div>
                {BOOT_LINES.map((l, i) => (
                    <p key={l} className="hud-text mb-1.5" style={{ animation: `boot-line 0.25s ease-out ${0.15 + i * 0.32}s both` }}>
                        <span className="text-ink-soft">[{String(i + 1).padStart(2, "0")}]</span> {l}… <span className="text-success">OK</span>
                    </p>
                ))}
            </div>
        </div>
    );
}

/** Compact XP/level readout for the sidebar. */
export function XpMeter() {
    const lv = useDerived((d) => levelInfo(xpBreakdown(d).total));
    return (
        <div aria-label={`Level ${lv.level}, ${lv.title}. ${lv.intoLevel} of ${lv.levelSize} XP to next level`}>
            <div className="flex items-baseline justify-between">
                <p className="text-xs font-medium text-ink-soft">Level <span className="hud-text text-sm font-semibold">{String(lv.level).padStart(2, "0")}</span> · {lv.title}</p>
                <span className="font-mono text-[10px] text-ink-soft">{lv.intoLevel}/{lv.levelSize} XP</span>
            </div>
            <div className="mt-2 flex gap-[3px]" aria-hidden="true">
                {Array.from({ length: 20 }, (_, i) => (
                    <span key={i} className={`h-1.5 flex-1 rounded-[1px] transition-colors duration-500 ${i < Math.round(lv.progress / 5) ? "bg-[var(--hud)] shadow-[0_0_6px_var(--hud)]" : "bg-surface-3"}`} />
                ))}
            </div>
        </div>
    );
}
