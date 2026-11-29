"use client";

import Link from "next/link";
import { useEffect, useMemo, type ReactNode } from "react";
import { achievements, levelInfo, xpBreakdown } from "@/lib/selectors";
import { playSound } from "@/lib/sound";
import { useDispatch, useStore } from "@/lib/store/StoreProvider";
import { Icon, type IconName } from "./ui/Icon";
import { Modal } from "./ui/Modal";

/** Deterministic pseudo-random so renders stay pure. */
const rand = (i: number, salt: number) => {
    const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
    return x - Math.floor(x);
};

/** Big glowing badge with rotating light rays and a spark burst. */
function Badge({ children }: { children: ReactNode }) {
    return (
        <div className="relative mx-auto grid h-40 w-40 place-items-center">
            <svg viewBox="0 0 200 200" className="celebrate-rays absolute inset-0 h-full w-full" aria-hidden="true">
                <defs>
                    <radialGradient id="ray-fade"><stop offset="0.25" stopColor="var(--color-accent)" stopOpacity="0.45" /><stop offset="1" stopColor="var(--color-accent)" stopOpacity="0" /></radialGradient>
                </defs>
                {Array.from({ length: 12 }, (_, i) => (
                    <path key={i} d="M100 100 L94 0 L106 0 Z" fill="url(#ray-fade)" transform={`rotate(${i * 30} 100 100)`} />
                ))}
            </svg>
            <div className="spin-slow absolute inset-5 rounded-full border border-dashed border-accent-2/50" aria-hidden="true" />
            {Array.from({ length: 14 }, (_, i) => {
                const a = (i / 14) * Math.PI * 2;
                const d = 62 + rand(i, 1) * 24;
                return (
                    <span key={i} aria-hidden="true" className="celebrate-burst absolute h-1.5 w-1.5 rounded-full"
                        style={{
                            background: i % 2 ? "var(--accent)" : "var(--accent-2)",
                            boxShadow: `0 0 8px ${i % 2 ? "var(--accent)" : "var(--accent-2)"}`,
                            ["--bx" as string]: `${Math.cos(a) * d}px`,
                            ["--by" as string]: `${Math.sin(a) * d}px`,
                        }} />
                );
            })}
            <div className="celebrate-badge relative grid h-24 w-24 place-items-center rounded-[28px] bg-gradient-to-br from-accent to-accent-2 text-white shadow-[0_18px_40px_-12px_var(--accent),inset_0_1px_0_rgb(255_255_255/0.4)]">
                <div className="absolute inset-[3px] rounded-[25px] border border-white/25" aria-hidden="true" />
                {children}
            </div>
        </div>
    );
}

/**
 * Celebrates achievements (and level-ups) the moment real activity unlocks them.
 * Closing records them as seen and adds them to the activity feed.
 */
export function Celebration() {
    const { data, ready } = useStore();
    const dispatch = useDispatch();
    const all = useMemo(() => achievements(data), [data]);
    const fresh = useMemo(() => all.filter((a) => a.unlocked && !data.seenAchievements.includes(a.id)), [all, data.seenAchievements]);
    const lv = useMemo(() => levelInfo(xpBreakdown(data).total), [data]);
    const levelUp = ready && fresh.length === 0 && lv.level > 1 && lv.level > data.seenLevel;
    const celebrating = ready && (fresh.length > 0 || levelUp);
    useEffect(() => {
        if (celebrating && data.settings.sounds) playSound(levelUp ? "levelup" : "success");
    }, [celebrating, levelUp, data.settings.sounds]);

    if (levelUp) {
        const close = () => dispatch({ type: "level/markSeen", level: lv.level, title: lv.title });
        return (
            <Modal open bare onClose={close} title="Level up" size="sm">
                <div className="px-7 pb-7 pt-8 text-center">
                    <Badge><span className="text-4xl font-bold tabular-nums">{lv.level}</span></Badge>
                    <p className="eyebrow mt-2">Level up</p>
                    <h3 className="mt-1 text-3xl font-bold tracking-tight">You&apos;re now a <span className="text-gradient">{lv.title}</span></h3>
                    <p className="mt-2 text-sm text-ink-soft">{lv.xp} XP earned through real progress: applications, resumes, skills, projects and practice.</p>
                    <div className="mt-5 text-left">
                        <div className="mb-1 flex justify-between text-xs text-ink-soft"><span>Next level</span><span className="tabular-nums">{lv.intoLevel} / {lv.levelSize} XP</span></div>
                        <div className="h-2 overflow-hidden rounded-full bg-surface-3"><div className="h-full rounded-full bg-gradient-to-r from-accent to-accent-2" style={{ width: `${lv.progress}%` }} /></div>
                    </div>
                    <button className="btn btn-primary mt-6 w-full" onClick={close} autoFocus>Continue</button>
                </div>
            </Modal>
        );
    }

    if (!ready || fresh.length === 0) return null;
    const close = () => dispatch({ type: "achievements/markSeen", achievements: fresh.map(({ id, title }) => ({ id, title })) });
    const main = fresh[0];
    const unlockedCount = all.filter((a) => a.unlocked).length;

    return (
        <Modal open bare onClose={close} title={fresh.length > 1 ? "Milestones reached" : "Milestone reached"} size="sm">
            <div className="px-7 pb-7 pt-8 text-center">
                <Badge><Icon name={main.icon as IconName} className="h-10 w-10" strokeWidth={1.8} /></Badge>
                <p className="eyebrow mt-2">{fresh.length > 1 ? `${fresh.length} milestones unlocked` : "Milestone unlocked"}</p>
                <h3 className="mt-1 text-3xl font-bold tracking-tight">{main.title}</h3>
                <p className="mt-2 text-ink-soft">{main.description}</p>

                {fresh.length > 1 && (
                    <ul className="mt-4 space-y-2 text-left">
                        {fresh.slice(1).map((a) => (
                            <li key={a.id} className="flex items-center gap-3 rounded-xl border border-line bg-surface-2/60 px-3 py-2">
                                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-accent to-accent-2 text-white"><Icon name={a.icon as IconName} className="h-4 w-4" /></span>
                                <span className="min-w-0"><span className="block text-sm font-semibold">{a.title}</span><span className="block truncate text-xs text-ink-soft">{a.description}</span></span>
                            </li>
                        ))}
                    </ul>
                )}

                <div className="mt-5 flex items-center justify-center gap-2">
                    <span className="chip border-accent/40 text-accent-ink"><Icon name="sparkles" className="h-3.5 w-3.5" /> Level {lv.level} · {lv.xp} XP</span>
                    <span className="chip">{unlockedCount} of {all.length} milestones</span>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-3" aria-hidden="true">
                    <div className="h-full rounded-full bg-gradient-to-r from-accent to-accent-2 transition-[width] duration-700" style={{ width: `${(unlockedCount / all.length) * 100}%` }} />
                </div>

                <div className="mt-6 grid grid-cols-2 gap-2">
                    <button className="btn btn-primary" onClick={close} autoFocus>Continue</button>
                    <Link href="/dashboard#achievements" onClick={close} className="btn btn-secondary">View milestones</Link>
                </div>
            </div>
        </Modal>
    );
}
