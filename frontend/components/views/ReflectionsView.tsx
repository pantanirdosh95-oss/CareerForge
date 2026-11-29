"use client";

import { useMemo, useState } from "react";
import { REFLECTIONS, THEME_LABELS, citation, reflectionForDay, type Reflection, type ReflectionTheme } from "@/lib/content/stoic";
import { useDispatch, useStore } from "@/lib/store/StoreProvider";
import { useNow } from "@/lib/useNow";
import { PageHeader, formatDate, useConfirm } from "../ui/Bits";
import { TextArea } from "../ui/Field";
import { Icon } from "../ui/Icon";
import { ConfirmDialog } from "../ui/Modal";
import { useToast } from "../ui/Toast";

function KindBadge({ r }: { r: Reflection }) {
    const label = r.kind === "quote" ? "Quotation" : r.kind === "paraphrase" ? "Paraphrase" : "Original reflection";
    return <span className="chip">{label}</span>;
}

export function ReflectionsView() {
    const now = useNow();
    const today = reflectionForDay(now || 1);
    const [theme, setTheme] = useState<ReflectionTheme | "all">("all");
    const [selected, setSelected] = useState<Reflection | null>(null);
    const active = selected ?? today;
    const list = theme === "all" ? REFLECTIONS : REFLECTIONS.filter((r) => r.theme === theme);

    return (
        <div className="space-y-8">
            <PageHeader color="gold" icon="feather" eyebrow="Reflections" title="The inner side of the search" subtitle="Short readings from the Stoics on discipline, patience and rejection, with a private place to think them through." />

            <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
                <figure className="card relative overflow-hidden p-8 sm:p-10">
                    <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-gold/10 blur-3xl" aria-hidden="true" />
                    <p className="eyebrow mb-4">{selected ? THEME_LABELS[active.theme] : "Today's reflection"}</p>
                    <blockquote key={active.id} className="font-serif text-2xl leading-snug sm:text-3xl motion-safe:animate-rise">
                        {active.kind === "quote" ? `“${active.text}”` : active.text}
                    </blockquote>
                    <figcaption className="mt-5 flex flex-wrap items-center gap-2 text-sm text-ink-soft">
                        <KindBadge r={active} />
                        {citation(active)}
                    </figcaption>
                    <div className="mt-8 border-t border-line pt-5">
                        <p className="eyebrow mb-2">In your career</p>
                        <p className="leading-relaxed">{active.application}</p>
                    </div>
                    {selected && <button className="btn btn-ghost btn-sm mt-6" onClick={() => setSelected(null)}>Back to today&apos;s reflection</button>}
                </figure>
                <Journal reflection={active} />
            </section>

            <section>
                <div className="mb-4 flex flex-wrap gap-1.5" role="group" aria-label="Filter by theme">
                    {(["all", ...Object.keys(THEME_LABELS)] as (ReflectionTheme | "all")[]).map((t) => (
                        <button key={t} aria-pressed={theme === t} onClick={() => setTheme(t)}
                            className={`rounded-full border px-3 py-1 text-xs font-medium transition ${theme === t ? "border-accent bg-accent text-on-accent" : "border-line-strong text-ink-soft hover:text-ink"}`}>
                            {t === "all" ? "All themes" : THEME_LABELS[t]}
                        </button>
                    ))}
                </div>
                <ul className="stagger grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                    {list.map((r, i) => (
                        <li key={r.id} style={{ ["--i" as string]: i }}>
                            <button onClick={() => { setSelected(r); window.scrollTo({ top: 0, behavior: "smooth" }); }} className={`card card-hover flex h-full w-full flex-col p-5 text-left ${active.id === r.id ? "border-accent/50" : ""}`}>
                                <p className="font-serif text-lg leading-snug">{r.kind === "quote" ? `“${r.text}”` : r.text}</p>
                                <p className="mt-auto pt-3 text-xs text-ink-soft">{r.author} · {THEME_LABELS[r.theme]}</p>
                            </button>
                        </li>
                    ))}
                </ul>
            </section>

            <p className="text-xs text-ink-soft">
                Quotations come from public-domain English translations (translator noted). Paraphrases restate an idea in our words and are labeled as such. Original reflections are written by CareerForge and are not historical quotations.
            </p>
        </div>
    );
}

function Journal({ reflection }: { reflection: Reflection }) {
    const { data } = useStore();
    const dispatch = useDispatch();
    const toast = useToast();
    const confirm = useConfirm();
    const [text, setText] = useState("");
    const notes = useMemo(() => data.reflectionNotes.filter((n) => n.reflectionId === reflection.id), [data.reflectionNotes, reflection.id]);

    return (
        <div className="card flex flex-col p-6">
            <p className="eyebrow mb-2 flex items-center gap-2"><Icon name="edit" className="h-3.5 w-3.5" /> Private journal</p>
            <p className="text-sm font-medium">{reflection.prompt}</p>
            <form className="mt-4" onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; dispatch({ type: "reflection/addNote", reflectionId: reflection.id, text }); setText(""); toast("Reflection saved."); }}>
                <TextArea label="Your thoughts" rows={5} value={text} onChange={(e) => setText(e.target.value)} placeholder="A few honest sentences is enough." />
                <button type="submit" className="btn btn-primary btn-sm mt-3" disabled={!text.trim()}>Save entry</button>
            </form>
            {notes.length > 0 && (
                <ul className="mt-6 space-y-3 border-t border-line pt-4">
                    {notes.map((n) => (
                        <li key={n.id} className="group rounded-lg bg-surface-2/60 p-3 text-sm">
                            <div className="mb-1 flex items-center justify-between text-[11px] text-ink-soft">
                                {formatDate(n.at, { month: "short", day: "numeric", year: "numeric" })}
                                <button className="opacity-0 transition group-hover:opacity-100 focus:opacity-100 hover:text-danger" onClick={() => confirm.ask({ title: "Delete entry?", message: "This journal entry will be permanently removed.", onConfirm: () => dispatch({ type: "reflection/deleteNote", id: n.id }) })} aria-label="Delete entry">
                                    <Icon name="trash" className="h-3.5 w-3.5" />
                                </button>
                            </div>
                            <p className="whitespace-pre-wrap">{n.text}</p>
                        </li>
                    ))}
                </ul>
            )}
            <p className="mt-auto pt-4 text-[11px] text-ink-soft">Journal entries stay in this browser and are never used for anything else.</p>
            <ConfirmDialog {...confirm.props} />
        </div>
    );
}
