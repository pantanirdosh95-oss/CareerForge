"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { citation, reflectionForDay } from "@/lib/content/stoic";
import {
    achievements, applicationStats, briefing, interviewStats, readiness, reminders, resumeStats, roadmap, skillStats, suggestions,
    weeklyActivity, weeklyProgress,
} from "@/lib/selectors";
import { useDispatch, useStore } from "@/lib/store/StoreProvider";
import { APPLICATION_STATUSES, type WeeklyGoals } from "@/lib/types";
import { useNow } from "@/lib/useNow";
import { cityFromTimeZone, greetingFor } from "@/lib/locale";
import { ColumnChart, HBarChart } from "../charts";
import { SECTION, STATUS_META } from "../theme";
import { TipCard } from "../TipCard";
import { AnimatedNumber, EmptyState, SectionTitle, StatCard, formatDate, timeAgo } from "../ui/Bits";
import { TextField } from "../ui/Field";
import { Icon, type IconName } from "../ui/Icon";
import { Modal } from "../ui/Modal";
import { ProgressBar } from "../ui/Progress";
import { openForge } from "../hud/CommandConsole";
import { ArcCore, useTypewriter } from "../hud/Hud";
import { Tilt } from "../fx/Tilt";
import { canSpeak, speak, stopSpeaking } from "@/lib/sound";
import { ActivityIcon } from "./ActivityView";

export function DashboardView() {
    const { data } = useStore();
    const dispatch = useDispatch();
    const now = useNow();

    const d = useMemo(() => {
        const stages = roadmap(data);
        return {
            stages,
            score: readiness(stages),
            apps: applicationStats(data.applications),
            res: resumeStats(data),
            skills: skillStats(data),
            interview: interviewStats(data),
            badges: achievements(data),
        };
    }, [data]);
    const time = useMemo(
        () => ({
            weekly: weeklyProgress(data, now),
            activity: weeklyActivity(data, now, 8),
            reminders: reminders(data, now),
            suggestions: suggestions(data, now),
            reflection: reflectionForDay(now || 1),
            briefing: now ? briefing(data, now) : "",
        }),
        [data, now]
    );

    const firstName = data.profile?.name.split(" ")[0];
    const next = d.stages.filter((s) => !s.done).slice(0, 3);
    const greeting = now ? greetingFor(now) : "Hello";

    return (
        <div className="space-y-8">
            {/* Hero */}
            <header className="relative overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-surface via-surface to-surface-2 p-6 sm:p-8">
                <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/20 blur-3xl" aria-hidden="true" />
                <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
                    <div>
                        <p className="eyebrow mb-2">{now ? `${formatDate(now, { weekday: "long", month: "long", day: "numeric" })}${cityFromTimeZone() ? ` · ${cityFromTimeZone()}` : ""}` : "Dashboard"}</p>
                        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                            {firstName ? <>{greeting}, <span className="text-gradient">{firstName}</span></> : <>Your career <span className="text-gradient">command center</span></>}
                        </h1>
                        <Briefing text={time.briefing} voice={data.settings.voice} />
                        <div className="mt-6 flex flex-wrap gap-2">
                            {next[0] ? (
                                <Link href={next[0].href} className="btn btn-primary">{next[0].cta} <Icon name="arrowRight" className="h-4 w-4" /></Link>
                            ) : null}
                            <Link href="/applications?new=1" className="btn btn-secondary"><Icon name="plus" className="h-4 w-4" /> Add application</Link>
                            <button className="btn btn-ghost" onClick={openForge}><Icon name="sparkles" className="h-4 w-4 text-[var(--hud)]" /> Ask Forgerr</button>
                        </div>
                    </div>
                    <Link href="/roadmap" className="group mx-auto flex flex-col items-center" aria-label={`Career readiness ${d.score}%. Open roadmap`}>
                        <Tilt max={14} glare={false} className="rounded-full">
                        <ArcCore value={d.score} label="Career readiness" size={210}>
                            <div>
                                <p className="hud-text text-4xl font-semibold tracking-tight"><AnimatedNumber value={d.score} suffix="%" /></p>
                                <p className="mt-0.5 text-[10px] uppercase tracking-[0.2em] text-ink-soft">Readiness</p>
                                <p className="text-[11px] text-ink-soft">{d.stages.filter((s) => s.done).length}/10 stages</p>
                            </div>
                        </ArcCore>
                        </Tilt>
                        <span className="mt-1 text-xs text-ink-soft transition group-hover:text-ink">Open roadmap →</span>
                    </Link>
                </div>
            </header>

            {!data.profile && (
                <section className="card flex flex-col gap-4 border-accent/40 p-6 sm:flex-row sm:items-center">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-pineapple-soft text-pineapple-ink"><Icon name="sparkles" className="h-6 w-6" /></span>
                    <div className="flex-1">
                        <h2 className="font-semibold">Personalize CareerForge in about 5 minutes</h2>
                        <p className="text-sm text-ink-soft">A short guided setup builds your roadmap, skill plan and recommendations around your goals.</p>
                    </div>
                    <Link href="/onboarding" className="btn btn-primary">Start setup <Icon name="arrowRight" className="h-4 w-4" /></Link>
                </section>
            )}

            {/* Suggestions + reflection */}
            <section className="grid gap-6 lg:grid-cols-[1fr_360px]">
                <div className="card p-6">
                    <SectionTitle action={<Link href="/roadmap" className="text-xs font-medium text-ink-soft hover:text-ink">Full roadmap →</Link>}>Recommended next</SectionTitle>
                    <ul className="stagger space-y-2.5">
                        {time.suggestions.map((s, i) => {
                            const c = SECTION[s.color];
                            return (
                                <li key={s.id} style={{ ["--i" as string]: i }} className="group flex items-start gap-3 rounded-xl border border-line bg-surface-2/50 p-3.5 transition hover:border-line-strong">
                                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${c.soft} ${c.ink}`}><Icon name={s.icon as IconName} className="h-4 w-4" /></span>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-semibold">{s.title}</p>
                                        <p className="text-xs leading-relaxed text-ink-soft">{s.body}</p>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-1">
                                        <Link href={s.href} className="btn btn-secondary btn-sm">{s.cta}</Link>
                                        <button className="btn btn-ghost btn-icon opacity-60 group-hover:opacity-100" onClick={() => dispatch({ type: "suggestion/dismiss", id: s.id })} aria-label={`Dismiss: ${s.title}`} title="Dismiss">
                                            <Icon name="x" className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                </li>
                            );
                        })}
                        {next.slice(0, Math.max(0, 3 - time.suggestions.length)).map((s, i) => {
                            const c = SECTION[s.color];
                            return (
                                <li key={s.id} style={{ ["--i" as string]: time.suggestions.length + i }} className="flex items-center gap-3 rounded-xl border border-line bg-surface-2/50 p-3.5">
                                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg text-sm font-semibold ${c.soft} ${c.ink}`}>{s.step}</span>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-semibold">{s.title}</p>
                                        <p className="text-xs text-ink-soft">{s.detail}</p>
                                    </div>
                                    <Link href={s.href} className="btn btn-secondary btn-sm">{s.cta}</Link>
                                </li>
                            );
                        })}
                        {time.suggestions.length === 0 && next.length === 0 && <li className="text-sm text-ink-soft">You&apos;re all caught up. Take a breath.</li>}
                    </ul>
                </div>

                {data.settings.showReflections && (
                    <figure className="card relative flex flex-col overflow-hidden p-6">
                        <div className="pointer-events-none absolute -bottom-16 -right-10 h-48 w-48 rounded-full bg-gold/10 blur-2xl" aria-hidden="true" />
                        <p className="eyebrow mb-3 flex items-center gap-2"><Icon name="feather" className="h-3.5 w-3.5" /> Daily reflection</p>
                        <blockquote className="text-xl leading-snug">
                            {time.reflection.kind === "quote" ? `“${time.reflection.text}”` : time.reflection.text}
                        </blockquote>
                        <figcaption className="mt-3 text-xs text-ink-soft">
                            {time.reflection.kind === "paraphrase" && <span className="chip mr-1.5">Paraphrase</span>}
                            {citation(time.reflection)}
                        </figcaption>
                        <p className="mt-4 border-t border-line pt-4 text-sm text-ink-soft">{time.reflection.application}</p>
                        <Link href="/reflections" className="mt-auto pt-4 text-xs font-medium text-accent-ink hover:underline">Reflect & journal →</Link>
                    </figure>
                )}
            </section>

            <TipCard context="dashboard" />

            {/* Application stats */}
            <section aria-labelledby="apps-stats">
                <SectionTitle id="apps-stats" action={<Link href="/applications" className="text-xs font-medium text-ink-soft hover:text-ink">Open tracker →</Link>}>Applications</SectionTitle>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                    <StatCard label="Total tracked" value={d.apps.total} color="sky" icon="briefcase" hint="Including drafts" href="/applications" />
                    <StatCard label="Submitted" value={d.apps.submitted} color="sky" icon="send" hint="Not in Draft" />
                    <StatCard label="Pending" value={d.apps.pending} color="amber" icon="clock" hint="Waiting to hear back" />
                    <StatCard label="Under review" value={d.apps.underReview} color="pineapple" icon="eye" />
                    <StatCard label="Interviews" value={d.apps.interviews} color="amber" icon="mic" hint="Ever reached Interview" />
                    <StatCard label="Rejected" value={d.apps.rejected} color="rose" icon="x" hint="Part of every search" />
                    <StatCard label="Offers" value={d.apps.offers} color="emerald" icon="star" hint="Received" />
                    <StatCard label="Accepted" value={d.apps.accepted} color="teal" icon="trophy" />
                </div>
            </section>

            {/* Charts */}
            <section className="grid gap-6 lg:grid-cols-2">
                <div className="card p-6">
                    <SectionTitle>Pipeline by status</SectionTitle>
                    {d.apps.total === 0 ? (
                        <EmptyState icon="briefcase" title="No applications yet" color="sky" action={<Link href="/applications?new=1" className="btn btn-primary btn-sm">Add your first</Link>}>
                            Your pipeline appears once you track applications.
                        </EmptyState>
                    ) : (
                        <HBarChart
                            title="Applications by current status"
                            data={APPLICATION_STATUSES.map((s) => ({ label: s, value: d.apps.counts[s], color: STATUS_META[s].hex, symbol: STATUS_META[s].symbol }))}
                        />
                    )}
                </div>
                <div className="card p-6">
                    <SectionTitle>Weekly activity</SectionTitle>
                    <p className="-mt-2 mb-3 text-xs text-ink-soft">Meaningful actions logged in each of the last 8 weeks.</p>
                    <ColumnChart
                        title="Actions per week, last 8 weeks"
                        color="var(--color-accent)"
                        data={time.activity.map((w) => ({ key: w.from, value: w.count, label: formatDate(w.from, { month: "short", day: "numeric" }) }))}
                    />
                </div>
            </section>

            {/* Resume / skills / interview */}
            <section className="grid gap-6 md:grid-cols-3">
                <Panel title="Resumes" href="/resumes" color="rose" icon="file">
                    <Metric label="Uploaded" value={d.res.uploaded} />
                    <Metric label="Analyzed" value={d.res.analyzed} />
                    <Metric label="Latest match" value={d.res.latestMatch === null ? "—" : `${d.res.latestMatch}%`} />
                    <Metric label="Best match" value={d.res.bestMatch === null ? "—" : `${d.res.bestMatch}%`} />
                    <p className="col-span-2 text-[11px] text-ink-soft">Match = share of a job&apos;s keywords found in your resume (estimate).</p>
                </Panel>
                <Panel title="Skills" href="/skills" color="emerald" icon="sprout">
                    <Metric label="Identified" value={d.skills.identified} />
                    <Metric label="Learning" value={d.skills.learning} />
                    <Metric label="To improve" value={d.skills.needsImprovement} />
                    <Metric label="Completed" value={d.skills.completed} />
                    {d.skills.gap.role && <div className="col-span-2"><ProgressBar value={d.skills.coverage} label={`${d.skills.gap.role} core skills`} color="bg-emerald" size="sm" /></div>}
                </Panel>
                <Panel title="Interview prep" href="/interview" color="amber" icon="mic">
                    <Metric label="Questions" value={d.interview.practicedCount} />
                    <Metric label="Sessions" value={d.interview.sessions} />
                    <Metric label="Checklist" value={`${d.interview.checklistDone}/${d.interview.checklistTotal}`} />
                    <Metric label="Avg. self-rating" value={d.interview.avgRating ?? "—"} />
                    <div className="col-span-2"><ProgressBar value={d.interview.progress} label="Preparation" color="bg-amber" size="sm" /></div>
                </Panel>
            </section>

            {/* Reminders + weekly goals */}
            <section className="grid gap-6 lg:grid-cols-2">
                <div className="card p-6">
                    <SectionTitle>Upcoming reminders</SectionTitle>
                    {time.reminders.length === 0 ? (
                        <p className="text-sm text-ink-soft">Nothing due in the next 7 days. Add a deadline or follow-up date to an application to see reminders here.</p>
                    ) : (
                        <ul className="space-y-2">
                            {time.reminders.map((r) => (
                                <li key={`${r.app.id}-${r.kind}`} className="flex items-center gap-3 rounded-xl border border-line bg-surface-2/50 px-3 py-2.5 text-sm">
                                    <Icon name={r.kind === "deadline" ? "flag" : "bell"} className="h-4 w-4 shrink-0 text-ink-soft" />
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate font-medium">{r.app.company} · {r.app.title}</p>
                                        <p className="text-xs text-ink-soft">{r.kind === "deadline" ? "Application deadline" : "Follow up"} · {formatDate(r.date)}</p>
                                    </div>
                                    <span className={`chip ${r.daysLeft < 0 ? "bg-danger/15 text-danger" : r.daysLeft <= 1 ? "bg-amber-soft text-amber-ink" : ""}`}>
                                        {r.daysLeft < 0 ? `${-r.daysLeft}d overdue` : r.daysLeft === 0 ? "Today" : `in ${r.daysLeft}d`}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                    <p className="mt-4 text-[11px] text-ink-soft">In-app reminders only. Email and push notifications require the backend (not yet built).</p>
                </div>
                <WeeklyGoalsCard weekly={time.weekly} goals={data.weeklyGoals} />
            </section>

            {/* Achievements */}
            <section className="card p-6" aria-labelledby="achievements">
                <SectionTitle id="achievements">
                    Milestones <span className="ml-1 text-sm font-normal text-ink-soft">{d.badges.filter((b) => b.unlocked).length} of {d.badges.length}</span>
                </SectionTitle>
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                    {d.badges.map((b) => (
                        <li
                            key={b.id}
                            className={`flex flex-col items-center rounded-xl border p-4 text-center transition duration-300 ${b.unlocked ? "border-accent/30 bg-pineapple-soft hover:-translate-y-0.5" : "border-dashed border-line opacity-70"}`}
                        >
                            <span className={`grid h-10 w-10 place-items-center rounded-full ${b.unlocked ? "bg-gradient-to-br from-accent to-accent-2 text-on-accent shadow-[0_6px_16px_-6px_var(--accent)]" : "bg-surface-3 text-ink-soft"}`}>
                                <Icon name={b.unlocked ? (b.icon as IconName) : "lock"} className="h-[18px] w-[18px]" />
                            </span>
                            <p className="mt-2 text-xs font-semibold leading-tight">{b.title}</p>
                            <p className="mt-0.5 text-[11px] leading-snug text-ink-soft">{b.description}</p>
                            <span className="sr-only">{b.unlocked ? "Unlocked" : "Locked"}</span>
                        </li>
                    ))}
                </ul>
            </section>

            {/* Recent activity */}
            <section className="card p-6">
                <SectionTitle action={<Link href="/activity" className="text-xs font-medium text-ink-soft hover:text-ink">View all →</Link>}>Recent activity</SectionTitle>
                {data.activity.length === 0 ? (
                    <p className="text-sm text-ink-soft">Your actions across CareerForge will appear here automatically.</p>
                ) : (
                    <ul className="space-y-2.5">
                        {data.activity.slice(0, 6).map((a) => (
                            <li key={a.id} className="flex items-center gap-3 text-sm">
                                <ActivityIcon type={a.type} />
                                <span className="flex-1">{a.message}</span>
                                <time className="shrink-0 text-xs text-ink-soft" dateTime={new Date(a.at).toISOString()}>{now ? timeAgo(a.at, now) : ""}</time>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </div>
    );
}

/** Forger's daily briefing, typed out; optionally spoken aloud. */
function Briefing({ text, voice }: { text: string; voice: boolean }) {
    const { shown, done } = useTypewriter(text, 16);
    const [speaking, setSpeaking] = useState(false);
    return (
        <div className="mt-4 max-w-xl rounded-lg border border-line bg-surface-2/40 px-4 py-3">
            <div className="mb-1 flex items-center justify-between gap-2">
                <p className="hud-text text-[10px] tracking-[0.2em]">FORGER · DAILY BRIEFING</p>
                {canSpeak() && text && (
                    <button
                        className="btn btn-ghost btn-sm -my-1"
                        onClick={() => {
                            if (speaking) { stopSpeaking(); setSpeaking(false); return; }
                            speak(text);
                            setSpeaking(true);
                            setTimeout(() => setSpeaking(false), Math.max(3000, text.length * 65));
                        }}
                        aria-label={speaking ? "Stop reading briefing" : "Read briefing aloud"}
                        title={voice ? "Read aloud" : "Read aloud (turn on Forger voice in Settings to hear answers automatically)"}
                    >
                        <Icon name={speaking ? "volumeOff" : "volume"} className="h-4 w-4" />
                    </button>
                )}
            </div>
            <p className={`text-sm leading-relaxed text-ink-soft ${!done ? "caret" : ""}`} aria-live="polite">{shown}</p>
        </div>
    );
}

function Panel({ title, href, color, icon, children }: { title: string; href: string; color: keyof typeof SECTION; icon: IconName; children: React.ReactNode }) {
    const c = SECTION[color];
    return (
        <div className="card card-hover p-5">
            <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-semibold">
                    <span className={`grid h-7 w-7 place-items-center rounded-lg ${c.soft} ${c.ink}`}><Icon name={icon} className="h-3.5 w-3.5" /></span>
                    {title}
                </h2>
                <Link href={href} className="text-xs font-medium text-ink-soft hover:text-ink">Open →</Link>
            </div>
            <dl className="grid grid-cols-2 gap-3">{children}</dl>
        </div>
    );
}

function Metric({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <div className="rounded-lg bg-surface-2/60 px-3 py-2">
            <dt className="text-[11px] text-ink-soft">{label}</dt>
            <dd className="text-lg font-semibold tabular-nums">{typeof value === "number" ? <AnimatedNumber value={value} /> : value}</dd>
        </div>
    );
}

function WeeklyGoalsCard({ weekly, goals }: { weekly: { applications: number; questions: number; learning: number }; goals: WeeklyGoals }) {
    const dispatch = useDispatch();
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(goals);
    const [error, setError] = useState("");

    const rows = [
        { key: "applications" as const, label: "Applications submitted", color: "bg-sky" },
        { key: "questions" as const, label: "Interview questions practiced", color: "bg-amber" },
        { key: "learning" as const, label: "Learning actions (skills, guides)", color: "bg-emerald" },
    ];

    const save = () => {
        if (Object.values(draft).some((v) => !Number.isInteger(v) || v < 0 || v > 50)) {
            setError("Use whole numbers between 0 and 50.");
            return;
        }
        dispatch({ type: "goals/set", goals: draft });
        setEditing(false);
    };

    return (
        <div className="card p-6">
            <SectionTitle action={<button className="btn btn-ghost btn-sm" onClick={() => { setDraft(goals); setError(""); setEditing(true); }}><Icon name="edit" className="h-4 w-4" /> Edit</button>}>
                This week
            </SectionTitle>
            <div className="space-y-4">
                {rows.map((r) => {
                    const target = goals[r.key];
                    const done = weekly[r.key];
                    return (
                        <div key={r.key}>
                            <div className="mb-1.5 flex justify-between text-sm">
                                <span>{r.label}</span>
                                <span className="font-medium tabular-nums">{done} / {target}{target > 0 && done >= target && <Icon name="check" className="ml-1 inline h-3.5 w-3.5 text-success" />}</span>
                            </div>
                            <ProgressBar value={target ? (done / target) * 100 : 0} label={r.label} color={r.color} size="sm" showValue={false} />
                        </div>
                    );
                })}
            </div>
            <p className="mt-4 text-[11px] text-ink-soft">Weeks start Monday. Choose goals you can keep during exams; steady beats intense.</p>

            <Modal open={editing} onClose={() => setEditing(false)} title="Weekly goals" size="sm"
                footer={<><button className="btn btn-secondary" onClick={() => setEditing(false)}>Cancel</button><button className="btn btn-primary" onClick={save}>Save goals</button></>}>
                <div className="space-y-4">
                    {rows.map((r) => (
                        <TextField key={r.key} label={r.label} type="number" min={0} max={50}
                            value={Number.isNaN(draft[r.key]) ? "" : draft[r.key]}
                            onChange={(e) => setDraft({ ...draft, [r.key]: e.target.valueAsNumber })} />
                    ))}
                    {error && <p className="text-sm font-medium text-danger" role="alert">{error}</p>}
                </div>
            </Modal>
        </div>
    );
}
