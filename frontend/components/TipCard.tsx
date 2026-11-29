"use client";

import { useState } from "react";
import { TIPS, type TipContext } from "@/lib/content/guides";
import { useDispatch, useStore } from "@/lib/store/StoreProvider";
import { Icon } from "./ui/Icon";

const KIND = {
    do: { label: "Do", bg: "bg-emerald-soft", badge: "text-emerald-ink", icon: "check" },
    dont: { label: "Don't", bg: "bg-rose-soft", badge: "text-rose-ink", icon: "x" },
    tip: { label: "Tip", bg: "bg-gold-soft", badge: "text-gold-ink", icon: "lightbulb" },
} as const;

/** Contextual tips for the current page. Cycles through tips; can be hidden in Settings. */
export function TipCard({ context }: { context: TipContext }) {
    const { data } = useStore();
    const dispatch = useDispatch();
    const tips = TIPS.filter((t) => t.context === context);
    const [index, setIndex] = useState(0);

    if (!data.settings.showTips || tips.length === 0) return null;
    const tip = tips[index % tips.length];
    const k = KIND[tip.kind];

    return (
        <aside aria-label="Career tip" className="card relative flex items-start gap-3 p-4">
            <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${k.bg} ${k.badge}`} aria-hidden="true">
                <Icon name={k.icon} className="h-4 w-4" />
            </span>
            <div className="flex-1">
                <p className="eyebrow">
                    {k.label} · {index % tips.length + 1}/{tips.length}
                </p>
                <p key={tip.id} className="mt-0.5 text-sm font-medium motion-safe:animate-rise">{tip.text}</p>
            </div>
            <div className="flex shrink-0 gap-1">
                <button className="btn btn-secondary btn-sm" onClick={() => setIndex((i) => i + 1)} aria-label="Show next tip">
                    Next
                </button>
                <button
                    className="btn btn-ghost btn-icon"
                    onClick={() => dispatch({ type: "settings/update", settings: { showTips: false } })}
                    aria-label="Hide tips (you can turn them back on in Settings)"
                    title="Hide tips (re-enable in Settings)"
                >
                    <Icon name="x" className="h-4 w-4" />
                </button>
            </div>
        </aside>
    );
}
