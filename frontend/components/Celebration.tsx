"use client";

import { useEffect, useMemo } from "react";
import { achievements, levelInfo, xpBreakdown } from "@/lib/selectors";
import { playSound } from "@/lib/sound";
import { useDispatch, useStore } from "@/lib/store/StoreProvider";
import { Icon, type IconName } from "./ui/Icon";
import { Modal } from "./ui/Modal";

const SPARK_COLORS = ["var(--color-pineapple)", "var(--color-sky)", "var(--color-teal)", "var(--color-gold)"];

/** Deterministic pseudo-random so renders stay pure. */
const rand = (i: number, salt: number) => {
    const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
    return x - Math.floor(x);
};

/**
 * Celebrates achievements the moment real activity unlocks them.
 * Closing the dialog records them as seen (and adds them to the activity feed).
 */
export function Celebration() {
    const { data, ready } = useStore();
    const dispatch = useDispatch();
    const fresh = useMemo(
        () => achievements(data).filter((a) => a.unlocked && !data.seenAchievements.includes(a.id)),
        [data]
    );

    const lv = useMemo(() => levelInfo(xpBreakdown(data).total), [data]);
    const levelUp = ready && fresh.length === 0 && lv.level > 1 && lv.level > data.seenLevel;
    const celebrating = ready && (fresh.length > 0 || levelUp);
    useEffect(() => {
        if (celebrating && data.settings.sounds) playSound(levelUp ? "levelup" : "success");
    }, [celebrating, levelUp, data.settings.sounds]);

    if (levelUp) {
        const closeLevel = () => dispatch({ type: "level/markSeen", level: lv.level, title: lv.title });
        return (
            <Modal open onClose={closeLevel} title="Level up" size="sm">
                <div className="flex flex-col items-center py-2 text-center">
                    <div className="relative grid h-28 w-28 place-items-center">
                        <span className="spin-slow absolute inset-0 rounded-full border border-dashed border-[var(--hud)]/50" />
                        <span className="pulse-core absolute inset-3 rounded-full bg-[var(--hud)]/15 blur-md" />
                        <span className="hud-text relative text-5xl font-semibold">{lv.level}</span>
                    </div>
                    <p className="mt-4 text-xl font-semibold">{lv.title}</p>
                    <p className="mt-1 text-sm text-ink-soft">{lv.xp} XP earned through real progress: applications, resumes, skills and practice.</p>
                    <button className="btn btn-primary mt-6 w-full" onClick={closeLevel} autoFocus>Continue</button>
                </div>
            </Modal>
        );
    }

    if (!ready || fresh.length === 0) return null;

    const close = () => dispatch({ type: "achievements/markSeen", achievements: fresh.map(({ id, title }) => ({ id, title })) });

    return (
        <>
            {/* a short, restrained burst of light flecks */}
            <div className="pointer-events-none fixed inset-0 z-[70] overflow-hidden" aria-hidden="true">
                {Array.from({ length: 28 }, (_, i) => (
                    <span
                        key={i}
                        className="absolute top-0 block h-1.5 w-1.5 rounded-full"
                        style={{
                            left: `${10 + rand(i, 1) * 80}%`,
                            background: SPARK_COLORS[i % SPARK_COLORS.length],
                            boxShadow: `0 0 8px ${SPARK_COLORS[i % SPARK_COLORS.length]}`,
                            animation: `confetti ${2.4 + rand(i, 2) * 1.6}s cubic-bezier(0.3,0.6,0.5,1) ${rand(i, 3) * 0.5}s forwards`,
                            ["--drift" as string]: `${(rand(i, 4) - 0.5) * 160}px`,
                        }}
                    />
                ))}
            </div>
            <Modal open onClose={close} title={fresh.length > 1 ? "Milestones reached" : "Milestone reached"} size="sm">
                <ul className="space-y-3">
                    {fresh.map((a, i) => (
                        <li key={a.id} className="flex items-center gap-4 rounded-xl border border-line bg-surface-2 p-3 motion-safe:animate-pop" style={{ animationDelay: `${i * 80}ms` }}>
                            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-accent to-accent-2 text-on-accent shadow-[0_8px_20px_-8px_var(--accent)]">
                                <Icon name={a.icon as IconName} className="h-5 w-5" />
                            </span>
                            <div>
                                <p className="font-semibold">{a.title}</p>
                                <p className="text-sm text-ink-soft">{a.description}</p>
                            </div>
                        </li>
                    ))}
                </ul>
                <p className="mt-4 font-serif text-lg italic leading-snug text-ink-soft">
                    Progress is made of steps like this one. Keep a pace you can sustain.
                </p>
                <button className="btn btn-primary mt-5 w-full" onClick={close} autoFocus>
                    Continue
                </button>
            </Modal>
        </>
    );
}
