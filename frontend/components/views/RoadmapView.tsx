"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { readiness, roadmap } from "@/lib/selectors";
import { useStore } from "@/lib/store/StoreProvider";
import { SECTION } from "../theme";
import { AnimatedNumber, Expandable, PageHeader } from "../ui/Bits";
import { Icon } from "../ui/Icon";
import { ProgressBar } from "../ui/Progress";

const PHASES = [
    { title: "Foundation", range: [0, 2], blurb: "Know yourself and your materials." },
    { title: "Growth", range: [3, 4], blurb: "Close the gap between you and the role." },
    { title: "Pursuit", range: [5, 7], blurb: "Find, apply and prepare." },
    { title: "Outcome", range: [8, 9], blurb: "Follow through to an offer." },
] as const;

export function RoadmapView() {
    const { data } = useStore();
    const stages = useMemo(() => roadmap(data), [data]);
    const score = readiness(stages);
    const currentIdx = stages.findIndex((s) => !s.done);
    const [open, setOpen] = useState<string | null>(stages[currentIdx]?.id ?? null);
    // The glowing line stops at "You are here". Stages can be completed out of order,
    // so later finished stages keep their own checkmarks without implying earlier ones are done.
    const lineFill = currentIdx === -1 ? 100 : (currentIdx / (stages.length - 1)) * 100;

    return (
        <div className="space-y-8">
            <PageHeader
                color="gold"
                icon="map"
                eyebrow="Career roadmap"
                title={data.profile ? `${data.profile.name.split(" ")[0]}'s path to ${data.profile.targetRole}` : "Your path from campus to offer"}
                subtitle="Ten stages, each measured from what you've actually done. Nothing is estimated or pre-filled."
            />

            <section className="grid gap-4 sm:grid-cols-3">
                <div className="card p-5">
                    <p className="text-xs text-ink-soft">Overall readiness</p>
                    <p className="mt-1 text-3xl font-semibold"><AnimatedNumber value={score} suffix="%" /></p>
                    <div className="mt-3"><ProgressBar value={score} label="Readiness" color="bg-gradient-to-r from-accent to-accent-2" showValue={false} size="sm" /></div>
                </div>
                <div className="card p-5">
                    <p className="text-xs text-ink-soft">Stages complete</p>
                    <p className="mt-1 text-3xl font-semibold"><AnimatedNumber value={stages.filter((s) => s.done).length} /><span className="text-lg text-ink-soft"> / 10</span></p>
                </div>
                <div className="card p-5">
                    <p className="text-xs text-ink-soft">You are here</p>
                    <p className="mt-1 text-lg font-semibold">{stages[currentIdx]?.title ?? "Journey complete"}</p>
                    {stages[currentIdx] && <Link href={stages[currentIdx].href} className="mt-2 inline-flex text-sm font-medium text-accent-ink hover:underline">{stages[currentIdx].cta} →</Link>}
                </div>
            </section>

            <section className="card relative overflow-hidden p-6 sm:p-8">
                <div className="relative">
                    {/* track + animated fill */}
                    <div className="absolute bottom-6 left-[19px] top-6 w-0.5 rounded-full bg-surface-3" aria-hidden="true" />
                    <div
                        className="absolute left-[19px] top-6 w-0.5 rounded-full bg-gradient-to-b from-accent via-accent-2 to-teal shadow-[0_0_12px_var(--accent)] transition-[height] duration-[1.4s] ease-[cubic-bezier(0.2,0.8,0.2,1)]"
                        style={{ height: `calc((100% - 3rem) * ${lineFill / 100})` }}
                        aria-hidden="true"
                    />
                    <div className="space-y-10">
                        {PHASES.map((phase) => (
                            <div key={phase.title}>
                                <div className="mb-4 ml-14">
                                    <p className="eyebrow">{phase.title}</p>
                                    <p className="text-sm text-ink-soft">{phase.blurb}</p>
                                </div>
                                <ol className="space-y-3">
                                    {stages.slice(phase.range[0], phase.range[1] + 1).map((s) => {
                                        const c = SECTION[s.color];
                                        const isCurrent = stages[currentIdx]?.id === s.id;
                                        const expanded = open === s.id;
                                        return (
                                            <li key={s.id} className="relative pl-14">
                                                <span
                                                    className={`absolute left-0 top-2 grid h-10 w-10 place-items-center rounded-full border text-sm font-semibold transition-all duration-500 ${
                                                        s.done
                                                            ? "border-transparent bg-gradient-to-br from-accent to-accent-2 text-on-accent shadow-[0_6px_18px_-6px_var(--accent)]"
                                                            : isCurrent
                                                              ? "border-accent bg-surface text-accent-ink ring-4 ring-accent/15"
                                                              : "border-line-strong bg-surface text-ink-soft"
                                                    }`}
                                                    aria-hidden="true"
                                                >
                                                    {s.done ? <Icon name="check" className="h-4 w-4" /> : s.step}
                                                    {isCurrent && <span className="absolute inset-0 animate-ping rounded-full border border-accent/40 motion-reduce:hidden" />}
                                                </span>
                                                <div className={`rounded-xl border transition-all duration-300 ${expanded ? "border-line-strong bg-surface-2/60" : "border-transparent hover:border-line hover:bg-surface-2/30"}`}>
                                                    <button
                                                        className="flex w-full items-center gap-3 px-4 py-3 text-left"
                                                        aria-expanded={expanded}
                                                        onClick={() => setOpen(expanded ? null : s.id)}
                                                    >
                                                        <div className="min-w-0 flex-1">
                                                            <p className="font-semibold">
                                                                {s.title}
                                                                {isCurrent && <span className="chip ml-2 border-accent/40 text-accent-ink">You are here</span>}
                                                            </p>
                                                            <p className="text-sm text-ink-soft">{s.description}</p>
                                                        </div>
                                                        <span className={`text-sm font-medium tabular-nums ${s.done ? "text-success" : "text-ink-soft"}`}>{Math.round(s.progress * 100)}%</span>
                                                        <Icon name="chevronDown" className={`h-4 w-4 text-ink-soft transition-transform duration-300 ${expanded ? "rotate-180" : ""}`} />
                                                    </button>
                                                    <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                                                        <div className="overflow-hidden">
                                                            <div className="space-y-3 px-4 pb-4">
                                                                <ProgressBar value={s.progress * 100} label={`${s.title} progress`} color={c.bg} size="sm" />
                                                                <p className="text-xs text-ink-soft"><strong className="text-ink">What counts:</strong> {s.detail}</p>
                                                                {!s.done && (
                                                                    <Link href={s.href} className="btn btn-primary btn-sm" tabIndex={expanded ? 0 : -1}>{s.cta} <Icon name="arrowRight" className="h-4 w-4" /></Link>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ol>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <Expandable title="How readiness is calculated">
                <p className="text-ink-soft">
                    Each of the 10 stages has a progress value between 0% and 100%, based only on data you&apos;ve entered (profile fields, resumes, analyses, skills, applications and practice). Overall readiness is the plain average of all ten. Some stages allow partial credit, as described under &quot;What counts&quot;.
                </p>
            </Expandable>
        </div>
    );
}
