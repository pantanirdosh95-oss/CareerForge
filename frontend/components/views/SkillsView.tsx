"use client";

import { useMemo, useState } from "react";
import { extractSkills } from "@/lib/analysis";
import { LEARNING_TIPS, SKILL_LIBRARY, TARGET_ROLES, findSkillDef } from "@/lib/content/skills";
import { skillGap } from "@/lib/selectors";
import { useDispatch, useStore } from "@/lib/store/StoreProvider";
import { SKILL_LEVELS, type Skill, type SkillLevel } from "@/lib/types";
import { TipCard } from "../TipCard";
import { EmptyState, PageHeader, SectionTitle, Segmented, useConfirm } from "../ui/Bits";
import { SelectField, TextArea, TextField } from "../ui/Field";
import { Icon } from "../ui/Icon";
import { ConfirmDialog } from "../ui/Modal";
import { ProgressRing } from "../ui/Progress";
import { useToast } from "../ui/Toast";

export function SkillsView() {
    const { data } = useStore();
    const dispatch = useDispatch();
    const toast = useToast();
    const confirm = useConfirm();
    const [role, setRole] = useState(data.profile?.targetRole || TARGET_ROLES[0]);
    const gap = useMemo(() => skillGap(data, role), [data, role]);
    const have = data.skills.filter((s) => s.status === "have");
    const learning = data.skills.filter((s) => s.status === "learning");
    const exploring = role !== data.profile?.targetRole;

    const add = (name: string, status: Skill["status"], level: SkillLevel = status === "learning" ? "Beginner" : "Intermediate") => {
        if (data.skills.some((s) => s.name.toLowerCase() === name.toLowerCase())) {
            toast(`${name} is already on your list.`, "info");
            return;
        }
        dispatch({ type: "skill/add", name, level, status });
        toast(status === "learning" ? `Added ${name} to your learning plan.` : `Added ${name} to your skills.`);
    };
    const findMine = (name: string) => data.skills.find((s) => (findSkillDef(s.name)?.name ?? s.name).toLowerCase() === name.toLowerCase());

    const roadmapItems = [...gap.missingCore, ...gap.missingBonus];

    return (
        <div className="space-y-8">
            <PageHeader color="emerald" icon="sprout" eyebrow="Skills" title="Skill gap & learning plan" subtitle="See what your target role needs, record what you know, and learn the rest through focused projects." />
            <TipCard context="skills" />

            {/* Gap overview */}
            <section className="card p-6">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
                    <div className="flex flex-col items-center text-center lg:w-56">
                        <ProgressRing value={gap.coverage} label={`${role} core skill coverage`} color="var(--color-emerald)" size={140} stroke={10}>
                            <div><p className="text-3xl font-semibold tabular-nums">{gap.coverage}%</p><p className="text-[11px] text-ink-soft">core coverage</p></div>
                        </ProgressRing>
                    </div>
                    <div className="flex-1">
                        <div className="mb-4 flex flex-wrap items-end gap-3">
                            <SelectField label="Compare against role" value={role} onChange={(e) => setRole(e.target.value)} className="w-full sm:w-72">
                                {TARGET_ROLES.map((r) => <option key={r}>{r}</option>)}
                            </SelectField>
                            {exploring && data.profile && <p className="pb-2 text-xs text-ink-soft">Exploring. Your target is still {data.profile.targetRole}.</p>}
                        </div>
                        <ul className="grid gap-2 sm:grid-cols-2">
                            {gap.required.map((r) => {
                                const state = r.have ? "have" : r.learning ? "learning" : "missing";
                                return (
                                    <li key={r.name} className="flex items-center gap-3 rounded-xl border border-line bg-surface-2/40 px-3 py-2.5">
                                        <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${state === "have" ? "bg-emerald text-canvas" : state === "learning" ? "bg-amber-soft text-amber-ink" : "border border-dashed border-line-strong text-ink-soft"}`} aria-hidden="true">
                                            <Icon name={state === "have" ? "check" : state === "learning" ? "clock" : "plus"} className="h-3.5 w-3.5" />
                                        </span>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-medium">{r.name}</p>
                                            <p className="text-[11px] text-ink-soft">{r.priority === "core" ? "Core" : "Bonus"} · {state === "have" ? "Acquired" : state === "learning" ? "Learning" : "Missing"}</p>
                                        </div>
                                        {state === "missing" && (
                                            <div className="flex shrink-0 gap-1">
                                                <button className="btn btn-ghost btn-sm" onClick={() => add(r.name, "have")} title="I already have this skill">Acquired</button>
                                                <button className="btn btn-secondary btn-sm" onClick={() => add(r.name, "learning")}>Learn</button>
                                            </div>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </div>
            </section>

            {/* Learning roadmap */}
            <section className="card p-6">
                <SectionTitle>Learning roadmap: {role}</SectionTitle>
                {roadmapItems.length === 0 ? (
                    <EmptyState icon="trophy" color="emerald" title="No gaps for this role">You cover every skill on our list for {role}. Deepen them with bigger projects, or explore another role.</EmptyState>
                ) : (
                    <ol className="relative space-y-4 border-l border-line pl-6">
                        {roadmapItems.map((r, i) => {
                            const mine = findMine(r.name);
                            const def = findSkillDef(r.name);
                            return (
                                <li key={r.name} className="relative">
                                    <span className={`absolute -left-[33px] top-1 grid h-4 w-4 place-items-center rounded-full border-2 ${mine?.status === "learning" ? "border-amber bg-amber" : "border-line-strong bg-surface"}`} aria-hidden="true" />
                                    <div className="flex flex-col gap-3 rounded-xl border border-line p-4 sm:flex-row sm:items-start">
                                        <div className="flex-1">
                                            <p className="text-xs text-ink-soft">Step {i + 1} · {r.priority === "core" ? "Core priority" : "Bonus"}{def ? ` · ${def.category}` : ""}</p>
                                            <p className="mt-0.5 font-semibold">{r.name}</p>
                                            <p className="mt-2 text-sm"><span className="text-ink-soft">Project idea:</span> {r.project}</p>
                                            {def && <p className="mt-1 text-xs text-ink-soft">{LEARNING_TIPS[def.category]}</p>}
                                        </div>
                                        <div className="shrink-0">
                                            {mine?.status === "learning" ? (
                                                <button className="btn btn-primary btn-sm" onClick={() => { dispatch({ type: "skill/complete", id: mine.id }); toast(`Marked ${r.name} as learned. Nice work.`); }}>
                                                    <Icon name="check" className="h-4 w-4" /> Mark learned
                                                </button>
                                            ) : (
                                                <button className="btn btn-secondary btn-sm" onClick={() => add(r.name, "learning")}>Start learning</button>
                                            )}
                                        </div>
                                    </div>
                                </li>
                            );
                        })}
                    </ol>
                )}
            </section>

            <section className="grid gap-6 lg:grid-cols-2">
                <MySkills have={have} learning={learning} onDelete={(s) => confirm.ask({ title: `Remove ${s.name}?`, message: "It will be removed from your skills and progress calculations.", confirmLabel: "Remove", onConfirm: () => dispatch({ type: "skill/delete", id: s.id }) })} />
                <AddSkill onAdd={add} />
            </section>

            <JobCompare onAdd={add} />
            <ConfirmDialog {...confirm.props} />
        </div>
    );
}

function MySkills({ have, learning, onDelete }: { have: Skill[]; learning: Skill[]; onDelete: (s: Skill) => void }) {
    const dispatch = useDispatch();
    const [tab, setTab] = useState<"have" | "learning">("have");
    const list = tab === "have" ? have : learning;
    return (
        <div className="card p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-base font-semibold">My skills</h2>
                <Segmented label="Skill list" value={tab} onChange={setTab} options={[{ value: "have", label: `Acquired (${have.length})` }, { value: "learning", label: `Learning (${learning.length})` }]} />
            </div>
            {list.length === 0 ? (
                <p className="text-sm text-ink-soft">{tab === "have" ? "No acquired skills yet. Add some, or mark role skills above." : "Nothing in progress. Pick a missing skill to start learning."}</p>
            ) : (
                <ul className="divide-y divide-line">
                    {list.map((s) => (
                        <li key={s.id} className="flex items-center gap-3 py-2.5">
                            <span className="flex-1 text-sm font-medium">{s.name}{s.completedAt && <span className="chip ml-2 text-success">Learned here</span>}</span>
                            {tab === "have" ? (
                                <select aria-label={`Level for ${s.name}`} className="input w-auto py-1 text-xs" value={s.level} onChange={(e) => dispatch({ type: "skill/update", id: s.id, level: e.target.value as SkillLevel })}>
                                    {SKILL_LEVELS.map((l) => <option key={l}>{l}</option>)}
                                </select>
                            ) : (
                                <button className="btn btn-secondary btn-sm" onClick={() => dispatch({ type: "skill/complete", id: s.id })}><Icon name="check" className="h-4 w-4" /> Learned</button>
                            )}
                            <button className="btn btn-ghost btn-icon hover:!bg-danger/15 hover:text-danger" onClick={() => onDelete(s)} aria-label={`Remove ${s.name}`}><Icon name="trash" className="h-4 w-4" /></button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

function AddSkill({ onAdd }: { onAdd: (name: string, status: Skill["status"], level?: SkillLevel) => void }) {
    const [name, setName] = useState("");
    const [level, setLevel] = useState<SkillLevel>("Intermediate");
    const [status, setStatus] = useState<Skill["status"]>("have");
    const [error, setError] = useState("");
    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const n = name.trim();
        if (!n) return setError("Enter a skill name.");
        if (n.length > 40) return setError("Keep it under 40 characters.");
        onAdd(findSkillDef(n)?.name ?? n, status, level);
        setName("");
        setError("");
    };
    return (
        <form className="card space-y-4 p-6" onSubmit={submit} noValidate>
            <h2 className="text-base font-semibold">Add a skill</h2>
            <TextField label="Skill" list="skill-options" value={name} onChange={(e) => { setName(e.target.value); setError(""); }} error={error || undefined} placeholder="Start typing, e.g. Python" />
            <datalist id="skill-options">{SKILL_LIBRARY.map((s) => <option key={s.name} value={s.name} />)}</datalist>
            <div className="grid gap-4 sm:grid-cols-2">
                <SelectField label="Status" value={status} onChange={(e) => setStatus(e.target.value as Skill["status"])}>
                    <option value="have">Acquired</option>
                    <option value="learning">I&apos;m learning this</option>
                </SelectField>
                <SelectField label="Level" value={level} onChange={(e) => setLevel(e.target.value as SkillLevel)}>
                    {SKILL_LEVELS.map((l) => <option key={l}>{l}</option>)}
                </SelectField>
            </div>
            <button type="submit" className="btn btn-primary"><Icon name="plus" className="h-4 w-4" /> Add skill</button>
        </form>
    );
}

function JobCompare({ onAdd }: { onAdd: (name: string, status: Skill["status"]) => void }) {
    const { data } = useStore();
    const apps = data.applications.filter((a) => a.description.trim());
    const [source, setSource] = useState(apps[0]?.id ?? "paste");
    const [text, setText] = useState("");
    const jd = data.applications.find((a) => a.id === source)?.description ?? text;
    const result = useMemo(() => {
        if (jd.trim().split(/\s+/).length < 10) return null;
        const mine = new Set(data.skills.filter((s) => s.status === "have").map((s) => (findSkillDef(s.name)?.name ?? s.name).toLowerCase()));
        const found = extractSkills(jd);
        return { have: found.filter((f) => mine.has(f.name.toLowerCase())), missing: found.filter((f) => !mine.has(f.name.toLowerCase())) };
    }, [jd, data.skills]);

    return (
        <section className="card p-6">
            <SectionTitle>Compare your skills with a job description</SectionTitle>
            <div className="grid gap-4 md:grid-cols-[280px_1fr]">
                <SelectField label="Job description" value={source} onChange={(e) => setSource(e.target.value)}>
                    {apps.map((a) => <option key={a.id} value={a.id}>{a.title} at {a.company}</option>)}
                    <option value="paste">Paste one…</option>
                </SelectField>
                {source === "paste" && <TextArea label="Paste job description" rows={4} value={text} onChange={(e) => setText(e.target.value)} />}
            </div>
            {result && (
                <div className="mt-5 grid gap-6 md:grid-cols-2">
                    <div>
                        <p className="mb-2 text-sm font-semibold">Acquired ({result.have.length})</p>
                        <div className="flex flex-wrap gap-1.5">{result.have.map((s) => <span key={s.name} className="chip text-emerald-ink">{s.name}</span>)}{result.have.length === 0 && <span className="text-sm text-ink-soft">None yet</span>}</div>
                    </div>
                    <div>
                        <p className="mb-2 text-sm font-semibold">Not on your list ({result.missing.length})</p>
                        <div className="flex flex-wrap gap-1.5">
                            {result.missing.map((s) => (
                                <button key={s.name} className="chip transition-colors hover:border-accent" onClick={() => onAdd(s.name, "learning")} title={`Add ${s.name} to learning plan`}>
                                    <Icon name="plus" className="h-3 w-3" /> {s.name}
                                </button>
                            ))}
                            {result.missing.length === 0 && <span className="text-sm text-ink-soft">Nothing missing</span>}
                        </div>
                        {result.missing.length > 0 && <p className="mt-2 text-xs text-ink-soft">Click a skill to add it to your learning plan.</p>}
                    </div>
                </div>
            )}
        </section>
    );
}
