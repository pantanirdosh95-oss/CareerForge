"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PROJECTS, findProject, type ProjectIdea, type ProjectLevel } from "@/lib/content/projects";
import { TARGET_ROLES } from "@/lib/content/skills";
import { recommendProjects } from "@/lib/selectors";
import { useDispatch, useStore } from "@/lib/store/StoreProvider";
import type { ProjectProgress } from "@/lib/types";
import { EmptyState, PageHeader, SectionTitle, Segmented, useConfirm } from "../ui/Bits";
import { SelectField } from "../ui/Field";
import { Icon } from "../ui/Icon";
import { ConfirmDialog, Modal } from "../ui/Modal";
import { ProgressBar } from "../ui/Progress";
import { useToast } from "../ui/Toast";

const LEVEL_STYLE: Record<ProjectLevel, string> = {
    Beginner: "text-emerald-ink",
    Intermediate: "text-sky-ink",
    Advanced: "text-gold-ink",
};

export function ProjectsView() {
    const { data } = useStore();
    const dispatch = useDispatch();
    const toast = useToast();
    const confirm = useConfirm();
    const [role, setRole] = useState(data.profile?.targetRole || TARGET_ROLES[0]);
    const [level, setLevel] = useState<ProjectLevel | "All">("All");
    const [open, setOpen] = useState<ProjectIdea | null>(null);

    const recs = useMemo(() => recommendProjects(data, role), [data, role]);
    const progressOf = (id: string) => data.projects.find((p) => p.projectId === id);
    const shown = recs.filter((r) => level === "All" || r.project.level === level);
    const top = shown.slice(0, 3);
    const rest = shown.slice(3);
    const active = data.projects.filter((p) => p.status === "building");
    const finished = data.projects.filter((p) => p.status === "done");

    const start = (p: ProjectIdea) => {
        dispatch({ type: "project/start", projectId: p.id, title: p.title });
        toast(`Started “${p.title}”. Tick off milestones as you build.`);
    };

    return (
        <div className="space-y-8">
            <PageHeader
                color="gold"
                icon="lightbulb"
                eyebrow="Project Lab"
                title="Projects that make you a stronger candidate"
                subtitle="Recommended portfolio projects ranked for your target role and the skills you're missing, each with a build plan and the reason employers will care."
            />

            {/* In progress */}
            {active.length > 0 && (
                <section>
                    <SectionTitle>In progress</SectionTitle>
                    <ul className="grid gap-4 md:grid-cols-2">
                        {active.map((pr) => <ActiveProject key={pr.projectId} progress={pr} onOpen={(p) => setOpen(p)} />)}
                    </ul>
                </section>
            )}

            {/* Recommendations */}
            <section className="card p-6">
                <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h2 className="text-base font-semibold">Recommended for you</h2>
                        <p className="text-sm text-ink-soft">Ranked by the core skills each project proves for your role, then fit and difficulty.</p>
                    </div>
                    <div className="flex flex-wrap items-end gap-3">
                        <SelectField label="Role" value={role} onChange={(e) => setRole(e.target.value)} className="w-60">
                            {TARGET_ROLES.map((r) => <option key={r}>{r}</option>)}
                        </SelectField>
                        <Segmented label="Difficulty" value={level} onChange={setLevel} options={[{ value: "All", label: "All" }, { value: "Beginner", label: "Beginner" }, { value: "Intermediate", label: "Intermediate" }, { value: "Advanced", label: "Advanced" }]} />
                    </div>
                </div>
                {!data.profile && (
                    <p className="mb-4 rounded-lg bg-surface-2/60 px-3 py-2 text-sm text-ink-soft">
                        <Link href="/onboarding" className="font-medium text-accent-ink hover:underline">Set up your profile</Link> and record your skills so recommendations target your real gaps.
                    </p>
                )}
                {top.length === 0 ? (
                    <EmptyState icon="search" title="No projects at this level">Try another difficulty.</EmptyState>
                ) : (
                    <ul className="grid gap-4 lg:grid-cols-3">
                        {top.map((r, i) => {
                            const pr = progressOf(r.project.id);
                            return (
                                <li key={r.project.id} className="card card-hover flex flex-col p-5">
                                    <div className="flex items-center justify-between">
                                        <span className={`chip ${i === 0 ? "border-accent/50 text-accent-ink" : ""}`}>{i === 0 ? "★ Top pick" : `#${i + 1}`}</span>
                                        <span className={`text-xs font-semibold ${LEVEL_STYLE[r.project.level]}`}>{r.project.level} · ~{r.project.weeks} wk</span>
                                    </div>
                                    <h3 className="mt-3 font-semibold leading-snug">{r.project.title}</h3>
                                    <p className="mt-1 text-sm text-ink-soft">{r.project.pitch}</p>
                                    <ul className="mt-3 space-y-1 text-xs">
                                        {r.reasons.slice(0, 3).map((why) => <li key={why} className="flex gap-1.5"><Icon name="check" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />{why}</li>)}
                                    </ul>
                                    {r.closes.length > 0 && (
                                        <div className="mt-3 flex flex-wrap gap-1">
                                            {r.closes.map((s) => <span key={s} className="chip text-[11px] text-accent-ink">Closes gap: {s}</span>)}
                                        </div>
                                    )}
                                    <div className="mt-auto flex gap-2 pt-4">
                                        <button className="btn btn-secondary btn-sm" onClick={() => setOpen(r.project)}>Details</button>
                                        {pr ? (
                                            <span className="chip self-center">{pr.status === "done" ? "Completed" : "In progress"}</span>
                                        ) : (
                                            <button className="btn btn-primary btn-sm" onClick={() => start(r.project)}><Icon name="plus" className="h-4 w-4" /> Start project</button>
                                        )}
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}

                {rest.length > 0 && (
                    <div className="mt-6">
                        <p className="mb-2 text-sm font-semibold">More ideas</p>
                        <ul className="divide-y divide-line">
                            {rest.map((r) => (
                                <li key={r.project.id} className="flex flex-wrap items-center gap-3 py-2.5">
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-medium">{r.project.title}</p>
                                        <p className="text-xs text-ink-soft">{r.project.skills.slice(0, 4).join(" · ")}</p>
                                    </div>
                                    <span className={`text-xs font-semibold ${LEVEL_STYLE[r.project.level]}`}>{r.project.level}</span>
                                    <button className="btn btn-ghost btn-sm" onClick={() => setOpen(r.project)}>View</button>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </section>

            {/* Completed */}
            <section className="card p-6">
                <SectionTitle>Completed projects</SectionTitle>
                {finished.length === 0 ? (
                    <p className="text-sm text-ink-soft">Finished projects appear here. Add them to your resume and portfolio, as they&apos;re your strongest interview material.</p>
                ) : (
                    <ul className="grid gap-3 md:grid-cols-2">
                        {finished.map((pr) => {
                            const p = findProject(pr.projectId);
                            if (!p) return null;
                            return (
                                <li key={pr.projectId} className="flex items-center gap-3 rounded-xl border border-line bg-surface-2/40 p-4">
                                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-accent to-accent-2 text-white"><Icon name="trophy" className="h-5 w-5" /></span>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate font-medium">{p.title}</p>
                                        {pr.link ? <a href={pr.link} target="_blank" rel="noopener noreferrer" className="truncate text-xs text-accent-ink hover:underline">{pr.link}</a> : <p className="text-xs text-ink-soft">Add a repo or demo link from Details</p>}
                                    </div>
                                    <button className="btn btn-ghost btn-sm" onClick={() => setOpen(p)}>Details</button>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </section>

            {open && (
                <ProjectModal
                    project={open}
                    progress={progressOf(open.id)}
                    onClose={() => setOpen(null)}
                    onStart={() => start(open)}
                    onRemove={() => confirm.ask({ title: "Remove this project?", message: "Its milestone progress will be cleared.", confirmLabel: "Remove", onConfirm: () => { dispatch({ type: "project/remove", projectId: open.id }); setOpen(null); } })}
                />
            )}
            <ConfirmDialog {...confirm.props} />
            <p className="text-xs text-ink-soft">{PROJECTS.length} projects in the library. Recommendations are suggestions, so pick what genuinely interests you; enthusiasm shows in interviews.</p>
        </div>
    );
}

function ActiveProject({ progress, onOpen }: { progress: ProjectProgress; onOpen: (p: ProjectIdea) => void }) {
    const dispatch = useDispatch();
    const p = findProject(progress.projectId);
    if (!p) return null;
    const pct = (progress.milestonesDone.length / p.milestones.length) * 100;
    const next = p.milestones.findIndex((_, i) => !progress.milestonesDone.includes(i));
    return (
        <li className="card p-5">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="font-semibold">{p.title}</p>
                    <p className="text-xs text-ink-soft">{progress.milestonesDone.length} of {p.milestones.length} milestones</p>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={() => onOpen(p)}>Open</button>
            </div>
            <div className="mt-3"><ProgressBar value={pct} label={`${p.title} progress`} color="bg-gradient-to-r from-accent to-accent-2" size="sm" showValue={false} /></div>
            {next >= 0 && (
                <label className="mt-3 flex cursor-pointer items-start gap-2 rounded-lg bg-surface-2/50 px-3 py-2 text-sm">
                    <input type="checkbox" className="mt-1 accent-[var(--accent)]" checked={false} onChange={() => dispatch({ type: "project/toggleMilestone", projectId: p.id, index: next, total: p.milestones.length, title: p.title })} />
                    <span><span className="text-xs text-ink-soft">Next milestone: </span>{p.milestones[next]}</span>
                </label>
            )}
        </li>
    );
}

function ProjectModal({ project: p, progress, onClose, onStart, onRemove }: { project: ProjectIdea; progress?: ProjectProgress; onClose: () => void; onStart: () => void; onRemove: () => void }) {
    const dispatch = useDispatch();
    const [link, setLink] = useState(progress?.link ?? "");
    const linkValid = !link || /^https?:\/\/\S+\.\S+/.test(link);
    return (
        <Modal open onClose={onClose} title={p.title} size="lg"
            footer={progress ? (
                <>
                    <button className="btn btn-ghost" onClick={onRemove}>Remove</button>
                    <button className="btn btn-primary" onClick={onClose}>Done</button>
                </>
            ) : (
                <>
                    <button className="btn btn-secondary" onClick={onClose}>Close</button>
                    <button className="btn btn-primary" onClick={onStart}><Icon name="plus" className="h-4 w-4" /> Start project</button>
                </>
            )}>
            <div className="space-y-5 text-sm">
                <div className="flex flex-wrap gap-2">
                    <span className={`chip ${LEVEL_STYLE[p.level]}`}>{p.level}</span>
                    <span className="chip">~{p.weeks} weeks</span>
                    {p.skills.map((s) => <span key={s} className="chip">{s}</span>)}
                </div>
                <p className="text-ink-soft">{p.pitch}</p>
                <div className="rounded-xl border border-accent/30 bg-accent/10 p-4">
                    <p className="mb-1 font-semibold text-accent-ink">Why it makes you a stronger candidate</p>
                    <p>{p.why}</p>
                </div>
                <div>
                    <p className="mb-2 font-semibold">Build plan</p>
                    <ol className="space-y-1.5">
                        {p.milestones.map((m, i) => {
                            const done = progress?.milestonesDone.includes(i) ?? false;
                            return (
                                <li key={m}>
                                    <label className={`flex items-start gap-2.5 rounded-lg px-2 py-1.5 ${progress ? "cursor-pointer hover:bg-surface-2/60" : ""}`}>
                                        <input
                                            type="checkbox"
                                            className="mt-1 accent-[var(--accent)]"
                                            disabled={!progress}
                                            checked={done}
                                            onChange={() => dispatch({ type: "project/toggleMilestone", projectId: p.id, index: i, total: p.milestones.length, title: p.title })}
                                        />
                                        <span className={done ? "text-ink-soft line-through" : ""}>{m}</span>
                                    </label>
                                </li>
                            );
                        })}
                    </ol>
                    {!progress && <p className="mt-2 text-xs text-ink-soft">Start the project to check off milestones.</p>}
                </div>
                <p><span className="font-semibold">Stretch goal: </span><span className="text-ink-soft">{p.stretch}</span></p>
                {progress && (
                    <div>
                        <label className="mb-1.5 block font-semibold" htmlFor="proj-link">Repo or demo link</label>
                        <div className="flex gap-2">
                            <input id="proj-link" className="input" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://github.com/you/project" aria-invalid={!linkValid || undefined} />
                            <button className="btn btn-secondary" disabled={!linkValid} onClick={() => dispatch({ type: "project/setLink", projectId: p.id, link })}>Save</button>
                        </div>
                        {!linkValid && <p className="mt-1 text-xs text-danger">Enter a full URL starting with https://</p>}
                    </div>
                )}
            </div>
        </Modal>
    );
}
