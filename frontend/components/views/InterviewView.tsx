"use client";

import { useMemo, useState } from "react";
import { answerFeedback, type AnswerFeedback } from "@/lib/analysis";
import { INTERVIEW_CHECKLIST, INTERVIEW_PRACTICE_TARGET, QUESTION_BANK, STAR_STEPS, type InterviewQuestion, type QuestionCategory } from "@/lib/content/interview";
import { interviewStats } from "@/lib/selectors";
import { useDispatch, useStore } from "@/lib/store/StoreProvider";
import { TipCard } from "../TipCard";
import { Expandable, PageHeader, SectionTitle, Segmented, StatCard, formatDate } from "../ui/Bits";
import { TextArea } from "../ui/Field";
import { Icon } from "../ui/Icon";
import { Modal } from "../ui/Modal";
import { ProgressBar } from "../ui/Progress";
import { useToast } from "../ui/Toast";

type Filter = "All" | QuestionCategory;

export function InterviewView() {
    const { data } = useStore();
    const dispatch = useDispatch();
    const stats = useMemo(() => interviewStats(data), [data]);
    const [filter, setFilter] = useState<Filter>("All");
    const [onlyMyRole, setOnlyMyRole] = useState(true);
    const [practicing, setPracticing] = useState<InterviewQuestion | null>(null);
    const role = data.profile?.targetRole;

    const questions = QUESTION_BANK.filter((q) => filter === "All" || q.category === filter).filter(
        (q) => q.category !== "Role-specific" || !onlyMyRole || !role || q.role === role
    );

    return (
        <div className="space-y-8">
            <PageHeader color="amber" icon="mic" eyebrow="Interview prep" title="Practice with purpose" subtitle="Rehearse out loud, structure your stories, and track your preparation over time. Encouragement over intimidation." />
            <TipCard context="interview" />

            <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
                <StatCard label="Questions practiced" value={stats.practicedCount} color="amber" icon="quote" hint={`Target: ${INTERVIEW_PRACTICE_TARGET}`} />
                <StatCard label="Sessions" value={stats.sessions} color="amber" icon="refresh" />
                <StatCard label="Behavioral / technical" value={`${stats.behavioral} / ${stats.technical}`} color="sunset" icon="mic" />
                <StatCard label="Avg. self-rating" value={stats.avgRating === null ? "—" : `${stats.avgRating}/5`} color="emerald" icon="star" />
            </section>
            <div className="card p-5">
                <ProgressBar value={stats.progress} label="Interview preparation" color="bg-amber" />
                <p className="mt-2 text-xs text-ink-soft">70% from practicing {INTERVIEW_PRACTICE_TARGET} different questions, 30% from the preparation checklist below.</p>
            </div>

            <section className="card p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-base font-semibold">Question bank</h2>
                    <div className="flex flex-wrap items-center gap-3">
                        {role && (
                            <label className="flex items-center gap-2 text-xs text-ink-soft">
                                <input type="checkbox" checked={onlyMyRole} onChange={(e) => setOnlyMyRole(e.target.checked)} className="accent-[var(--accent)]" />
                                Role questions for {role} only
                            </label>
                        )}
                        <Segmented label="Question category" value={filter} onChange={setFilter} options={[{ value: "All", label: "All" }, { value: "Behavioral", label: "Behavioral" }, { value: "Technical", label: "Technical" }, { value: "Role-specific", label: "Role" }]} />
                    </div>
                </div>
                <ul className="stagger divide-y divide-line">
                    {questions.map((q, i) => {
                        const done = stats.practicedIds.has(q.id);
                        const count = data.sessions.filter((s) => s.questionId === q.id).length;
                        return (
                            <li key={q.id} style={{ ["--i" as string]: Math.min(i, 12) }} className="flex items-center gap-3 py-3">
                                <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${done ? "bg-emerald text-canvas" : "border border-line-strong"}`} aria-label={done ? "Practiced" : "Not practiced yet"}>
                                    {done && <Icon name="check" className="h-3.5 w-3.5" />}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-medium">{q.text}</p>
                                    <p className="text-[11px] text-ink-soft">{q.category}{q.role ? ` · ${q.role}` : ""}{count ? ` · practiced ${count}×` : ""}</p>
                                </div>
                                <button className={`btn btn-sm ${done ? "btn-ghost" : "btn-secondary"}`} onClick={() => setPracticing(q)}>{done ? "Again" : "Practice"}</button>
                            </li>
                        );
                    })}
                </ul>
            </section>

            <section className="grid gap-6 lg:grid-cols-2">
                <div className="card p-6">
                    <SectionTitle>Preparation checklist</SectionTitle>
                    <ul className="space-y-1">
                        {INTERVIEW_CHECKLIST.map((c) => {
                            const checked = data.interviewChecklist.includes(c.id);
                            return (
                                <li key={c.id}>
                                    <label className="flex cursor-pointer items-start gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-surface-2">
                                        <input type="checkbox" className="peer sr-only" checked={checked} onChange={() => dispatch({ type: "interview/toggleChecklist", itemId: c.id })} />
                                        <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border transition peer-focus-visible:ring-2 peer-focus-visible:ring-accent ${checked ? "border-transparent bg-accent text-on-accent" : "border-line-strong"}`} aria-hidden="true">
                                            {checked && <Icon name="check" className="h-3.5 w-3.5" />}
                                        </span>
                                        <span className={`text-sm ${checked ? "text-ink-soft line-through" : ""}`}>{c.text}</span>
                                    </label>
                                </li>
                            );
                        })}
                    </ul>
                </div>
                <div className="space-y-4">
                    <Expandable title="The STAR method, explained" defaultOpen>
                        <ol className="space-y-2">
                            {STAR_STEPS.map((s) => (
                                <li key={s.key}><strong>{s.label}:</strong> <span className="text-ink-soft">{s.prompt}</span></li>
                            ))}
                        </ol>
                        <p className="mt-3 text-xs text-ink-soft">Spend most of your time on Action and Result. Keep Situation and Task to a sentence or two each.</p>
                    </Expandable>
                    <div className="card border-dashed p-5">
                        <div className="flex items-start gap-3">
                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-surface-3 text-ink-soft"><Icon name="lock" className="h-4 w-4" /></span>
                            <div>
                                <p className="font-semibold">AI mock interviews <span className="chip ml-1">Not available yet</span></p>
                                <p className="mt-1 text-sm text-ink-soft">Live AI interviewers with spoken feedback need the CareerForge backend and an AI provider, which aren&apos;t set up yet. Until then, the practice editor gives rule-based feedback on your written answers.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="card p-6">
                <SectionTitle>Practice history</SectionTitle>
                {data.sessions.length === 0 ? (
                    <p className="text-sm text-ink-soft">Your practice sessions will appear here, so you can see how your answers improve.</p>
                ) : (
                    <ul className="space-y-2">
                        {data.sessions.slice(0, 20).map((s) => {
                            const q = QUESTION_BANK.find((x) => x.id === s.questionId);
                            return (
                                <li key={s.id}>
                                    <Expandable title={<span className="flex flex-1 flex-wrap items-center gap-2 pr-2"><span className="truncate">{q?.text ?? "Question"}</span><span className="chip">{"★".repeat(s.rating)}{"☆".repeat(5 - s.rating)}</span><span className="text-xs font-normal text-ink-soft">{formatDate(s.at, { month: "short", day: "numeric" })}</span></span>}>
                                        <p className="whitespace-pre-wrap text-ink-soft">{s.answer}</p>
                                        {s.feedback.length > 0 && <ul className="mt-3 list-disc space-y-1 pl-5 text-xs">{s.feedback.map((f, i) => <li key={i}>{f}</li>)}</ul>}
                                    </Expandable>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </section>

            {practicing && <PracticeModal key={practicing.id} question={practicing} onClose={() => setPracticing(null)} />}
        </div>
    );
}

function PracticeModal({ question, onClose }: { question: InterviewQuestion; onClose: () => void }) {
    const dispatch = useDispatch();
    const toast = useToast();
    const behavioral = question.category === "Behavioral" && question.id !== "b1" && question.id !== "b8" && question.id !== "b7";
    const [star, setStar] = useState<Record<string, string>>({ situation: "", task: "", action: "", result: "" });
    const [answer, setAnswer] = useState("");
    const [rating, setRating] = useState(3);
    const [feedback, setFeedback] = useState<AnswerFeedback | null>(null);
    const [error, setError] = useState("");

    const fullAnswer = behavioral ? STAR_STEPS.map((s) => `${s.label}: ${star[s.key]}`).join("\n\n") : answer;
    const wordCount = (behavioral ? Object.values(star).join(" ") : answer).split(/\s+/).filter(Boolean).length;

    const check = () => {
        if (wordCount < 5) return setError("Write a bit more before asking for feedback.");
        setError("");
        setFeedback(answerFeedback(behavioral ? Object.values(star).join(" ") : answer, { behavioral, starParts: behavioral ? star : undefined }));
    };
    const save = () => {
        if (wordCount < 5) return setError("Write your answer first. Even a rough draft counts.");
        const fb = feedback ?? answerFeedback(behavioral ? Object.values(star).join(" ") : answer, { behavioral, starParts: behavioral ? star : undefined });
        dispatch({ type: "interview/saveSession", session: { questionId: question.id, answer: fullAnswer, rating, feedback: [...fb.positive.map((p) => `✓ ${p}`), ...fb.improve.map((p) => `→ ${p}`)] } });
        toast("Practice session saved.");
        onClose();
    };

    return (
        <Modal open onClose={onClose} title="Practice session" size="lg"
            footer={<><button className="btn btn-secondary" onClick={check}><Icon name="sparkles" className="h-4 w-4" /> Check my answer</button><button className="btn btn-primary" onClick={save}>Save session</button></>}>
            <p className="eyebrow mb-1">{question.category}{question.role ? ` · ${question.role}` : ""}</p>
            <h3 className="text-lg font-semibold">{question.text}</h3>
            <p className="mt-2 rounded-lg bg-amber-soft px-3 py-2 text-sm text-amber-ink"><Icon name="lightbulb" className="mr-1.5 inline h-4 w-4" />{question.hint}</p>

            <div className="mt-5 space-y-4">
                {behavioral ? (
                    STAR_STEPS.map((s) => (
                        <TextArea key={s.key} label={s.label} rows={s.key === "action" ? 4 : 2} placeholder={s.prompt} value={star[s.key]} onChange={(e) => setStar({ ...star, [s.key]: e.target.value })} />
                    ))
                ) : (
                    <TextArea label="Your answer" rows={8} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Write it the way you'd say it. Talk through your reasoning." hint="Tip: read it out loud afterwards and time yourself." />
                )}
                <p className="text-xs text-ink-soft">{wordCount} words · about {Math.max(1, Math.round(wordCount / 150))} min spoken</p>

                <fieldset>
                    <legend className="mb-2 text-sm font-semibold">How did that feel? (self-rating)</legend>
                    <div className="flex gap-1" role="radiogroup">
                        {[1, 2, 3, 4, 5].map((n) => (
                            <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} out of 5`} onClick={() => setRating(n)}
                                className={`grid h-9 w-9 place-items-center rounded-lg border text-sm font-semibold transition active:scale-95 ${n <= rating ? "border-transparent bg-amber text-canvas" : "border-line-strong text-ink-soft"}`}>
                                {n}
                            </button>
                        ))}
                    </div>
                </fieldset>
                {error && <p className="text-sm font-medium text-danger" role="alert">{error}</p>}

                {feedback && (
                    <div className="grid gap-3 rounded-xl border border-line bg-surface-2/60 p-4 motion-safe:animate-pop sm:grid-cols-2">
                        <div>
                            <p className="mb-1 text-sm font-semibold text-success">What&apos;s working</p>
                            <ul className="space-y-1 text-sm">{feedback.positive.length ? feedback.positive.map((p) => <li key={p}>✓ {p}</li>) : <li className="text-ink-soft">Keep building it out.</li>}</ul>
                        </div>
                        <div>
                            <p className="mb-1 text-sm font-semibold text-amber-ink">To strengthen</p>
                            <ul className="space-y-1 text-sm">{feedback.improve.length ? feedback.improve.map((p) => <li key={p}>→ {p}</li>) : <li className="text-ink-soft">Nothing flagged. Practice saying it aloud.</li>}</ul>
                        </div>
                        <p className="text-[11px] text-ink-soft sm:col-span-2">Rule-based checks for length, numbers, STAR completeness, “I” vs “we”, and filler words. They can&apos;t judge content quality the way an interviewer or AI coach would.</p>
                    </div>
                )}
            </div>
        </Modal>
    );
}
