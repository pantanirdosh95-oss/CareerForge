"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { GUIDES, GUIDE_CATEGORIES, TIPS, type Guide, type GuideCategory, type TipContext } from "@/lib/content/guides";
import { personalizedGuides } from "@/lib/selectors";
import { useDispatch, useStore } from "@/lib/store/StoreProvider";
import { useNow } from "@/lib/useNow";
import { TipCard } from "../TipCard";
import { EmptyState, PageHeader, SectionTitle } from "../ui/Bits";
import { Icon } from "../ui/Icon";
import { Modal } from "../ui/Modal";
import { ProgressBar } from "../ui/Progress";

const TIP_CONTEXT_LABEL: Record<TipContext, string> = {
    dashboard: "Mindset", applications: "Applications", resumes: "Resumes", interview: "Interviews", skills: "Skills", career: "Career basics",
};

export function CareerCenterView() {
    const { data } = useStore();
    const dispatch = useDispatch();
    const now = useNow();
    const [open, setOpen] = useState<Guide | null>(null);
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState<GuideCategory | "All" | "Tips">("All");

    const ranked = useMemo(() => personalizedGuides(data.profile, now || 1), [data.profile, now]);
    const forYou = ranked.filter((r) => r.reasons.length > 0).slice(0, 3);
    const readCount = data.guidesRead.length;

    const q = query.trim().toLowerCase();
    const guides = (category === "Tips" ? [] : GUIDES.filter((g) => category === "All" || category === g.category)).filter(
        (g) => !q || [g.title, g.summary, ...g.steps, ...g.dos, ...g.donts].some((t) => t.toLowerCase().includes(q))
    );
    const tips = category === "All" || category === "Tips" ? TIPS.filter((t) => !q || t.text.toLowerCase().includes(q)) : [];

    return (
        <div className="space-y-8">
            <PageHeader color="teal" icon="compass" eyebrow="Career Center" title="Guidance for every stage" subtitle="Practical playbooks for internships, first jobs, networking and the move from campus to work, tailored to your profile." />
            <TipCard context="career" />

            <section className="card p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-base font-semibold">Recommended for you</h2>
                    <div className="w-48"><ProgressBar value={(readCount / GUIDES.length) * 100} label={`${readCount} of ${GUIDES.length} guides read`} color="bg-teal" size="sm" /></div>
                </div>
                {!data.profile ? (
                    <p className="text-sm text-ink-soft">
                        <Link href="/onboarding" className="font-medium text-accent-ink hover:underline">Complete your profile</Link> to get recommendations based on your experience, interests and graduation date.
                    </p>
                ) : forYou.length === 0 ? (
                    <p className="text-sm text-ink-soft">No strong matches from your profile yet. Browse the full library below.</p>
                ) : (
                    <ul className="grid gap-4 md:grid-cols-3">
                        {forYou.map(({ guide, reasons }) => (
                            <li key={guide.id}>
                                <button onClick={() => setOpen(guide)} className="card card-hover flex h-full w-full flex-col p-5 text-left">
                                    <span className="text-2xl" aria-hidden="true">{guide.emoji}</span>
                                    <p className="mt-3 font-semibold">{guide.title}</p>
                                    <p className="mt-1 flex-1 text-sm text-ink-soft">{guide.summary}</p>
                                    <p className="mt-3 text-xs text-teal-ink">Why: {reasons.join(" · ")}</p>
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            <section>
                <SectionTitle>Resource library</SectionTitle>
                <div className="card mb-4 flex flex-col gap-3 p-4 md:flex-row md:items-center">
                    <label className="relative flex-1">
                        <span className="sr-only">Search resources</span>
                        <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
                        <input type="search" className="input pl-9" placeholder="Search guides and tips…" value={query} onChange={(e) => setQuery(e.target.value)} />
                    </label>
                    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by category">
                        {(["All", ...GUIDE_CATEGORIES, "Tips"] as const).map((c) => (
                            <button key={c} aria-pressed={category === c} onClick={() => setCategory(c)}
                                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${category === c ? "border-accent bg-accent text-on-accent" : "border-line-strong text-ink-soft hover:text-ink"}`}>
                                {c}
                            </button>
                        ))}
                    </div>
                </div>

                {guides.length === 0 && tips.length === 0 ? (
                    <EmptyState icon="search" color="teal" title="Nothing found">Try a different word or category.</EmptyState>
                ) : (
                    <div className="space-y-6">
                        {guides.length > 0 && (
                            <ul className="stagger grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                {guides.map((g, i) => {
                                    const read = data.guidesRead.includes(g.id);
                                    return (
                                        <li key={g.id} style={{ ["--i" as string]: i }}>
                                            <button onClick={() => setOpen(g)} className="card card-hover flex h-full w-full items-start gap-3 p-4 text-left">
                                                <span className="text-xl" aria-hidden="true">{g.emoji}</span>
                                                <span className="min-w-0 flex-1">
                                                    <span className="block text-sm font-semibold">{g.title}</span>
                                                    <span className="mt-0.5 block text-xs text-ink-soft">{g.category}</span>
                                                </span>
                                                {read && <span className="chip text-success"><Icon name="check" className="h-3 w-3" /> Read</span>}
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                        {tips.length > 0 && (
                            <div className="card p-5">
                                <p className="mb-3 text-sm font-semibold">Tips, dos & don&apos;ts ({tips.length})</p>
                                <ul className="grid gap-2 md:grid-cols-2">
                                    {tips.map((t) => (
                                        <li key={t.id} className="flex items-start gap-2 rounded-lg bg-surface-2/50 px-3 py-2 text-sm">
                                            <span className={`chip shrink-0 ${t.kind === "do" ? "text-emerald-ink" : t.kind === "dont" ? "text-rose-ink" : "text-gold-ink"}`}>{t.kind === "do" ? "Do" : t.kind === "dont" ? "Don't" : "Tip"}</span>
                                            <span><span className="text-[11px] text-ink-soft">{TIP_CONTEXT_LABEL[t.context]} · </span>{t.text}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                )}
            </section>

            {open && (
                <Modal open onClose={() => setOpen(null)} title={open.title} size="lg"
                    footer={
                        <button className={`btn ${data.guidesRead.includes(open.id) ? "btn-secondary" : "btn-primary"}`} onClick={() => dispatch({ type: "guide/toggleRead", guideId: open.id, title: open.title })}>
                            <Icon name="check" className="h-4 w-4" /> {data.guidesRead.includes(open.id) ? "Marked as read (undo)" : "Mark as read"}
                        </button>
                    }>
                    <p className="text-ink-soft">{open.summary}</p>
                    <h3 className="mt-5 text-sm font-semibold">Step by step</h3>
                    <ol className="mt-2 space-y-2">
                        {open.steps.map((s, i) => (
                            <li key={i} className="flex gap-3 text-sm"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-teal-soft text-xs font-semibold text-teal-ink">{i + 1}</span>{s}</li>
                        ))}
                    </ol>
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                        <div className="rounded-xl border border-line p-4">
                            <p className="mb-2 text-sm font-semibold text-emerald-ink">Do</p>
                            <ul className="space-y-1 text-sm">{open.dos.map((d) => <li key={d}>✓ {d}</li>)}</ul>
                        </div>
                        <div className="rounded-xl border border-line p-4">
                            <p className="mb-2 text-sm font-semibold text-rose-ink">Don&apos;t</p>
                            <ul className="space-y-1 text-sm">{open.donts.map((d) => <li key={d}>✕ {d}</li>)}</ul>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
}
