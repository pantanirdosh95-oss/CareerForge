"use client";

import { useMemo } from "react";
import { achievements } from "@/lib/selectors";
import { useDispatch, useStore } from "@/lib/store/StoreProvider";
import { Icon, type IconName } from "./ui/Icon";
import { Modal } from "./ui/Modal";

const SPARK_COLORS = ["var(--color-lavender)", "var(--color-sky)", "var(--color-teal)", "var(--color-gold)"];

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
