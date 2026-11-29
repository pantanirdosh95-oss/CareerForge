"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { citation, reflectionForDay } from "@/lib/content/stoic";
import { clockTime, greetingFor } from "@/lib/locale";
import {
    achievements, applicationStats, briefing, interviewStats, levelInfo, readiness, reminders, resumeStats, roadmap,
    skillStats, suggestions, weeklyActivity, weeklyProgress, xpBreakdown,
} from "@/lib/selectors";
import { canSpeak, speak, stopSpeaking } from "@/lib/sound";
import { useDispatch, useStore } from "@/lib/store/StoreProvider";
import { APPLICATION_STATUSES, type WeeklyGoals } from "@/lib/types";
import { useNow } from "@/lib/useNow";
import { ColumnChart, HBarChart } from "../charts";
import { openForge } from "../hud/CommandConsole";
import { useTypewriter } from "../hud/Hud";
import { SECTION, STATUS_META } from "../theme";
import { AnimatedNumber, EmptyState, formatDate, timeAgo } from "../ui/Bits";
import { TextField } from "../ui/Field";
import { Icon, type IconName } from "../ui/Icon";
import { Modal } from "../ui/Modal";
import { ProgressBar, ProgressRing } from "../ui/Progress";
import { ActivityIcon } from "./ActivityView";

const SECTIONS = [
    { id: "overview", label: "Overview" },
    { id: "next", label: "Next steps" },
    { id: "pipeline", label: "Pipeline" },
    { id: "progress", label: "Progress" },
    { id: "week", label: "This week" },
    { id: "milestones", label: "Milestones" },
];

function SectionLabel({ id, title }: { id: string; title: string }) {
    return (
        <div id={id} className="scroll-mt-36 flex items-center gap-3 pt-4 lg:scroll-mt-24">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">{title}</h2>
            <span className="h-px flex-1 bg-line" aria-hidden="true" />
        </div>
    );
}

/** Sticky jump bar: shows where you are on the dashboard and jumps between sections. */
function SectionNav() {
    const [active, setActive] = useState("overview");
    // Active = the last section whose heading has scrolled up to just below the bar.
    useEffect(() => {
        let raf = 0;
        const update = () => {
            raf = 0;
            let current = SECTIONS[0].id;
            for (const sec of SECTIONS) {
                const el = document.getElementById(sec.id);
                if (el && el.getBoundingClientRect().top <= 150) current = sec.id;
            }
            // at the very bottom, the last section is the one being read
            if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = SECTIONS[SECTIONS.length - 1].id;
            setActive(current);
        };
        const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
        update();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
    }, []);
    return (
        <nav aria-label="Dashboard sections" className="nav-solid sticky top-[4.5rem] z-30 -mx-1 flex gap-1 overflow-x-auto rounded-2xl p-1.5 [scrollbar-width:none] lg:top-4">
            {SECTIONS.map((sec) => (
                <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    aria-current={active === sec.id ? "true" : undefined}
                                        className={`shrink-0 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${active === sec.id ? "bg-accent/15 text-accent-ink" : "text-ink-soft hover:bg-surface-2/60 hover:text-ink"}`}
                >
                    {sec.label}
                </a>
            ))}
        </nav>
    );
}

function Panel({ title, action, children, className = "" }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
    return (
        <section className={`card p-5 sm:p-6 ${className}`}>
            {(title || action) && (
                <div className="mb-4 flex items-center justify-between gap-3">
                    {title && <h2 className="text-[15px] font-semibold tracking-tight">{title}</h2>}
                    {action}
                </div>
            )}
            {children}
        </section>
    );
}

const more = (href: string, label = "View all") => (
    <Link href={href} className="inline-flex items-center gap-1 text-xs font-medium text-ink-soft transition hover:text-ink">{label} <Icon name="arrowRight" className="h-3.5 w-3.5" /></Link>
);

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
            level: levelInfo(xpBreakdown(data).total),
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
    const next = d.stages.filter((s) => !s.done);
    const projectsDone = data.projects.filter((p) => p.status === "done").length;
    const unlocked = d.badges.filter((b) => b.unlocked).length;

    return (
        <div className="space-y-6">
            <SectionNav />
            <div id="overview" className="scroll-mt-36 space-y-6 lg:scroll-mt-24">
            {/* ===== Hero + readiness ===== */}
            <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
                <section className="card relative overflow-hidden p-6 sm:p-8">
                    <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-accent/20 blur-3xl" aria-hidden="true" />
                    <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-accent-2/15 blur-3xl" aria-hidden="true" />
                    <div className="relative">
                        <p className="text-xs font-medium text-ink-soft">{now ? `${formatDate(now, { weekday: "long", month: "long", day: "numeric" })} · ${clockTime(now)}` : ""}</p>
                        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                            {now ? greetingFor(now) : "Hello"}{firstName ? <>, <span className="text-gradient">{firstName}</span></> : ""}
                        </h1>
                        <Briefing text={time.briefing} />
                        <div className="mt-6 flex flex-wrap gap-2">
                            {next[0] && <Link href={next[0].href} className="btn btn-primary">{next[0].cta} <Icon name="arrowRight" className="h-4 w-4" /></Link>}
                            <Link href="/applications?new=1" className="btn btn-secondary"><Icon name="plus" className="h-4 w-4" /> Add application</Link>
                            <button className="btn btn-ghost" onClick={openForge}><Icon name="sparkles" className="h-4 w-4 text-accent-ink" /> Forger</button>
                        </div>
                    </div>
                </section>

                <Link href="/roadmap" className="card card-hover flex flex-col items-center justify-center p-6 text-center" aria-label={`Career readiness ${d.score}%. Open roadmap`}>
                    <ProgressRing value={d.score} label="Career readiness" color="var(--color-accent)" size={150} stroke={11}>
                        <div>
                            <p className="text-4xl font-bold tracking-tight"><AnimatedNumber value={d.score} suffix="%" /></p>
                            <p className="text-[11px] text-ink-soft">readiness</p>
                        </div>
                    </ProgressRing>
                    <p className="mt-3 text-sm font-medium">{d.stages.filter((s) => s.done).length} of 10 stages complete</p>
                    <div className="mt-4 w-full rounded-xl bg-surface-2/60 px-4 py-3 text-left">
                        <div className="flex items-baseline justify-between text-xs">
                            <span className="font-semibold">Level {d.level.level} · {d.level.title}</span>
                            <span className="tabular-nums text-ink-soft">{d.level.intoLevel}/{d.level.levelSize} XP</span>
                        </div>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-3"><div className="h-full rounded-full bg-gradient-to-r from-accent to-accent-2 transition-[width] duration-700" style={{ width: `${d.level.progress}%` }} /></div>
                    </div>
                </Link>
            </div>

            {!data.profile && (
                <section className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent-ink"><Icon name="sparkles" className="h-5 w-5" /></span>
                    <div className="flex-1">
                        <p className="font-semibold">Personalize CareerForge in about 5 minutes</p>
                        <p className="text-sm text-ink-soft">A short setup builds your roadmap, skill plan and recommendations around your goals.</p>
                    </div>
                    <Link href="/onboarding" className="btn btn-primary">Start setup <Icon name="arrowRight" className="h-4 w-4" /></Link>
                </section>
            )}

            {/* ===== Key numbers ===== */}
            <section className="card grid grid-cols-2 divide-line overflow-hidden sm:grid-cols-4 sm:divide-x" aria-label="Key numbers">
                {([
                    ["Applications", d.apps.total, "briefcase", `${d.apps.counts.Draft} drafts`, "/applications"],
                    ["Submitted", d.apps.submitted, "send", `${d.apps.pending + d.apps.underReview} awaiting reply`, "/applications"],
                    ["Interviews", d.apps.interviews, "mic", `${d.interview.practicedCount} questions practiced`, "/interview"],
                    ["Offers", d.apps.offers, "trophy", d.apps.accepted ? `${d.apps.accepted} accepted` : "keep going", "/applications"],
                ] as [string, number, IconName, string, string][]).map(([label, v, icon, sub, href]) => (
                    <Link key={label} href={href} className="group flex items-center gap-4 p-5 transition hover:bg-surface-2/40">
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent-ink transition group-hover:scale-105"><Icon name={icon} className="h-5 w-5" /></span>
                        <div className="min-w-0">
                            <p className="text-xs text-ink-soft">{label}</p>
                            <p className="text-2xl font-bold leading-tight"><AnimatedNumber value={v} /></p>
                            <p className="truncate text-[11px] text-ink-soft">{sub}</p>
                        </div>
                    </Link>
                ))}
            </section>

            </div>

            {/* ===== Next steps + reflection ===== */}
            <SectionLabel id="next" title="Next steps" />
            <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
                <Panel title="Recommended next" action={more("/roadmap", "Roadmap")}>
                    <ul className="space-y-2">
                        {time.suggestions.map((s) => {
                            const c = SECTION[s.color];
                            return (
                                <li key={s.id} className="group flex items-center gap-3 rounded-xl border border-line bg-surface-2/40 p-3 transition hover:border-line-strong">
                                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${c.soft} ${c.ink}`}><Icon name={s.icon as IconName} className="h-4 w-4" /></span>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-semibold">{s.title}</p>
                                        <p className="truncate text-xs text-ink-soft">{s.body}</p>
                                    </div>
                                    <Link href={s.href} className="btn btn-secondary btn-sm">{s.cta}</Link>
                                    <button className="btn btn-ghost btn-icon opacity-50 transition group-hover:opacity-100" onClick={() => dispatch({ type: "suggestion/dismiss", id: s.id })} aria-label={`Dismiss: ${s.title}`}><Icon name="x" className="h-3.5 w-3.5" /></button>
                                </li>
                            );
                        })}
                        {next.slice(0, Math.max(0, 3 - time.suggestions.length)).map((s) => {
                            const c = SECTION[s.color];
                            return (
                                <li key={s.id} className="flex items-center gap-3 rounded-xl border border-line bg-surface-2/40 p-3">
                                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg text-sm font-bold ${c.soft} ${c.ink}`}>{s.step}</span>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-semibold">{s.title}</p>
                                        <p className="truncate text-xs text-ink-soft">{s.detail}</p>
                                    </div>
                                    <Link href={s.href} className="btn btn-secondary btn-sm">{s.cta}</Link>
                                </li>
                            );
                        })}
                        {time.suggestions.length === 0 && next.length === 0 && <li className="text-sm text-ink-soft">You&apos;re all caught up.</li>}
                    </ul>
                </Panel>

                {data.settings.showReflections ? (
                    <figure className="card relative flex flex-col overflow-hidden p-6">
                        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-accent-2/15 blur-2xl" aria-hidden="true" />
                        <p className="flex items-center gap-2 text-xs font-semibold text-ink-soft"><Icon name="feather" className="h-3.5 w-3.5 text-accent-ink" /> Daily reflection</p>
                        <blockquote className="mt-3 text-lg font-semibold leading-snug">{time.reflection.kind === "quote" ? `“${time.reflection.text}”` : time.reflection.text}</blockquote>
                        <figcaption className="mt-2 text-xs text-ink-soft">{citation(time.reflection)}</figcaption>
                        <p className="mt-4 border-t border-line pt-3 text-sm text-ink-soft">{time.reflection.application}</p>
                        <Link href="/reflections" className="mt-auto pt-3 text-xs font-medium text-accent-ink hover:underline">Reflect & journal →</Link>
                    </figure>
                ) : (
                    <WeeklyGoalsCard weekly={time.weekly} goals={data.weeklyGoals} />
                )}
            </div>

            {/* ===== Charts ===== */}
            <SectionLabel id="pipeline" title="Pipeline" />
            <div className="grid gap-6 lg:grid-cols-2">
                <Panel title="Pipeline" action={more("/applications", "Tracker")}>
                    {d.apps.total === 0 ? (
                        <EmptyState icon="briefcase" title="No applications yet" color="sky" action={<Link href="/applications?new=1" className="btn btn-primary btn-sm">Add your first</Link>}>Your pipeline appears once you track applications.</EmptyState>
                    ) : (
                        <HBarChart title="Applications by current status" data={APPLICATION_STATUSES.map((s) => ({ label: s, value: d.apps.counts[s], color: STATUS_META[s].hex, symbol: STATUS_META[s].symbol }))} />
                    )}
                </Panel>
                <Panel title="Weekly activity" action={more("/activity", "History")}>
                    <ColumnChart title="Actions per week, last 8 weeks" color="var(--color-accent)" data={time.activity.map((w) => ({ key: w.from, value: w.count, label: formatDate(w.from, { month: "short", day: "numeric" }) }))} />
                </Panel>
            </div>

            {/* ===== Progress across the workspace ===== */}
            <SectionLabel id="progress" title="Progress" />
            <section className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Progress">
                {([
                    { title: "Resume", href: "/resumes", icon: "file", value: d.res.bestMatch ?? 0, big: d.res.bestMatch === null ? "—" : `${d.res.bestMatch}%`, sub: d.res.uploaded ? `best match · ${d.res.uploaded} uploaded` : "upload to analyze", color: "var(--color-rose)" },
                    { title: "Skills", href: "/skills", icon: "sprout", value: d.skills.coverage, big: `${d.skills.coverage}%`, sub: d.skills.gap.role ? `core coverage · ${d.skills.needsImprovement} to learn` : "set a target role", color: "var(--color-emerald)" },
                    { title: "Interview", href: "/interview", icon: "mic", value: d.interview.progress, big: `${d.interview.progress}%`, sub: `${d.interview.practicedCount} practiced · ${d.interview.checklistDone}/${d.interview.checklistTotal} checklist`, color: "var(--color-amber)" },
                    { title: "Projects", href: "/projects", icon: "lightbulb", value: data.projects.length ? (projectsDone / data.projects.length) * 100 : 0, big: `${projectsDone}`, sub: `${data.projects.length - projectsDone} in progress`, color: "var(--color-gold)" },
                ] as { title: string; href: string; icon: IconName; value: number; big: string; sub: string; color: string }[]).map((m) => (
                    <Link key={m.title} href={m.href} className="card card-hover flex items-center gap-4 p-4">
                        <ProgressRing value={m.value} label={`${m.title} progress`} color={m.color} size={64} stroke={7}>
                            <Icon name={m.icon} className="h-5 w-5 text-ink-soft" />
                        </ProgressRing>
                        <div className="min-w-0">
                            <p className="text-xs text-ink-soft">{m.title}</p>
                            <p className="text-xl font-bold">{m.big}</p>
                            <p className="truncate text-[11px] text-ink-soft">{m.sub}</p>
                        </div>
                    </Link>
                ))}
            </section>

            {/* ===== Reminders + goals ===== */}
            <SectionLabel id="week" title="This week" />
            <div className="grid gap-6 lg:grid-cols-2">
                <Panel title="Upcoming" action={more("/applications", "Tracker")}>
                    {time.reminders.length === 0 ? (
                        <p className="text-sm text-ink-soft">Nothing due in the next 7 days. Add deadlines or follow-up dates to applications to see them here.</p>
                    ) : (
                        <ul className="space-y-2">
                            {time.reminders.map((r) => (
                                <li key={`${r.app.id}-${r.kind}`} className="flex items-center gap-3 rounded-xl bg-surface-2/50 px-3 py-2.5 text-sm">
                                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent-ink"><Icon name={r.kind === "deadline" ? "flag" : "bell"} className="h-4 w-4" /></span>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate font-medium">{r.app.company} · {r.app.title}</p>
                                        <p className="text-xs text-ink-soft">{r.kind === "deadline" ? "Deadline" : "Follow up"} · {formatDate(r.date)}</p>
                                    </div>
                                    <span className={`chip ${r.daysLeft < 0 ? "bg-danger/15 text-danger" : r.daysLeft <= 1 ? "bg-amber-soft text-amber-ink" : ""}`}>
                                        {r.daysLeft < 0 ? `${-r.daysLeft}d overdue` : r.daysLeft === 0 ? "Today" : `in ${r.daysLeft}d`}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </Panel>
                {data.settings.showReflections ? <WeeklyGoalsCard weekly={time.weekly} goals={data.weeklyGoals} /> : <div />}
            </div>

            {/* ===== Milestones + recent activity ===== */}
            <SectionLabel id="milestones" title="Milestones & activity" />
            <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
                <Panel title={`Milestones · ${unlocked} of ${d.badges.length}`} action={<span className="text-xs text-ink-soft">{Math.round((unlocked / d.badges.length) * 100)}%</span>}>
                    <div id="achievements" className="grid grid-cols-5 gap-2 sm:grid-cols-7">
                        {d.badges.map((b) => (
                            <div key={b.id} title={`${b.title}: ${b.description}${b.unlocked ? "" : " (locked)"}`}
                                className={`group grid aspect-square place-items-center rounded-xl transition duration-300 ${b.unlocked ? "bg-gradient-to-br from-accent to-accent-2 text-white shadow-[0_8px_20px_-10px_var(--accent)] hover:-translate-y-0.5" : "border border-dashed border-line-strong text-ink-soft/60"}`}>
                                <Icon name={b.unlocked ? (b.icon as IconName) : "lock"} className="h-5 w-5" />
                                <span className="sr-only">{b.title}: {b.unlocked ? "unlocked" : "locked"}</span>
                            </div>
                        ))}
                    </div>
                    <p className="mt-3 text-xs text-ink-soft">Hover a badge to see what it&apos;s for.</p>
                </Panel>
                <Panel title="Recent activity" action={more("/activity")}>
                    {data.activity.length === 0 ? (
                        <p className="text-sm text-ink-soft">Your actions across CareerForge appear here automatically.</p>
                    ) : (
                        <ul className="space-y-2.5">
                            {data.activity.slice(0, 6).map((a) => (
                                <li key={a.id} className="flex items-center gap-3 text-sm">
                                    <ActivityIcon type={a.type} />
                                    <span className="min-w-0 flex-1 truncate">{a.message}</span>
                                    <time className="shrink-0 text-xs text-ink-soft" dateTime={new Date(a.at).toISOString()}>{now ? timeAgo(a.at, now) : ""}</time>
                                </li>
                            ))}
                        </ul>
                    )}
                </Panel>
            </div>
        </div>
    );
}

/** Forger's daily briefing, typed out; optionally read aloud. */
function Briefing({ text }: { text: string }) {
    const { shown, done } = useTypewriter(text, 14);
    const [speaking, setSpeaking] = useState(false);
    return (
        <div className="mt-4 flex max-w-2xl items-start gap-3">
            <p className={`flex-1 leading-relaxed text-ink-soft ${!done ? "caret" : ""}`} aria-live="polite">{shown}</p>
            {canSpeak() && text && (
                <button
                    className="btn btn-ghost btn-icon -mt-1 shrink-0"
                    onClick={() => {
                        if (speaking) { stopSpeaking(); setSpeaking(false); return; }
                        speak(text);
                        setSpeaking(true);
                        setTimeout(() => setSpeaking(false), Math.max(3000, text.length * 65));
                    }}
                    aria-label={speaking ? "Stop reading briefing" : "Read briefing aloud"}
                    title="Read aloud"
                >
                    <Icon name={speaking ? "volumeOff" : "volume"} className="h-4 w-4" />
                </button>
            )}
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
        { key: "questions" as const, label: "Questions practiced", color: "bg-amber" },
        { key: "learning" as const, label: "Learning actions", color: "bg-emerald" },
    ];
    const save = () => {
        if (Object.values(draft).some((v) => !Number.isInteger(v) || v < 0 || v > 50)) return setError("Use whole numbers between 0 and 50.");
        dispatch({ type: "goals/set", goals: draft });
        setEditing(false);
    };
    return (
        <Panel title="This week" action={<button className="btn btn-ghost btn-sm" onClick={() => { setDraft(goals); setError(""); setEditing(true); }}><Icon name="edit" className="h-3.5 w-3.5" /> Edit</button>}>
            <div className="space-y-4">
                {rows.map((r) => {
                    const target = goals[r.key], done = weekly[r.key];
                    return (
                        <div key={r.key}>
                            <div className="mb-1.5 flex justify-between text-sm">
                                <span>{r.label}</span>
                                <span className="font-semibold tabular-nums">{done} / {target}{target > 0 && done >= target && <Icon name="check" className="ml-1 inline h-3.5 w-3.5 text-success" />}</span>
                            </div>
                            <ProgressBar value={target ? (done / target) * 100 : 0} label={r.label} color={r.color} size="sm" showValue={false} />
                        </div>
                    );
                })}
            </div>
            <p className="mt-4 text-[11px] text-ink-soft">Weeks start Monday. Steady beats intense.</p>
            <Modal open={editing} onClose={() => setEditing(false)} title="Weekly goals" size="sm"
                footer={<><button className="btn btn-secondary" onClick={() => setEditing(false)}>Cancel</button><button className="btn btn-primary" onClick={save}>Save goals</button></>}>
                <div className="space-y-4">
                    {rows.map((r) => (
                        <TextField key={r.key} label={r.label} type="number" min={0} max={50} value={Number.isNaN(draft[r.key]) ? "" : draft[r.key]} onChange={(e) => setDraft({ ...draft, [r.key]: e.target.valueAsNumber })} />
                    ))}
                    {error && <p className="text-sm font-medium text-danger" role="alert">{error}</p>}
                </div>
            </Modal>
        </Panel>
    );
}
