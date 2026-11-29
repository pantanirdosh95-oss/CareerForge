"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import { CAREER_INTERESTS, ROLE_SKILLS, TARGET_ROLES } from "@/lib/content/skills";
import { personalizedGuides, skillGap } from "@/lib/selectors";
import { useDispatch, useStore } from "@/lib/store/StoreProvider";
import { PROFILE_DEFAULTS } from "@/lib/store/storage";
import {
    EDUCATION_LEVELS, EXPERIENCE_LEVELS, OPPORTUNITY_TYPES, WORK_MODES,
    type EducationLevel, type ExperienceLevel, type Profile,
} from "@/lib/types";
import { useNow } from "@/lib/useNow";
import { Logo, ThemeToggle } from "../AppShell";
import { SelectField, TextArea, TextField } from "../ui/Field";
import { Icon } from "../ui/Icon";
import { useToast } from "../ui/Toast";

type Draft = Omit<Profile, "updatedAt">;
type Errors = Partial<Record<keyof Draft, string>>;

const INDUSTRIES = ["Technology", "Finance", "Healthcare", "Education", "Government & Public Sector", "Consulting", "Media & Entertainment", "Energy & Climate", "Research & Academia", "Nonprofit"];

const EMPTY: Draft = {
    ...PROFILE_DEFAULTS,
    name: "", university: "", major: "", graduationDate: "", experienceLevel: "No experience yet",
    targetRole: "", interests: [], linkedin: "", github: "",
};

export function validateProfile(p: Draft, fields?: (keyof Draft)[]): Errors {
    const e: Errors = {};
    const check = (k: keyof Draft) => !fields || fields.includes(k);
    if (check("name") && p.name.trim().length < 2) e.name = "Please enter your name.";
    if (check("major") && !p.major.trim()) e.major = "Your field of study helps us personalize guidance.";
    if (check("graduationDate") && !/^\d{4}-\d{2}$/.test(p.graduationDate)) e.graduationDate = "Pick your (expected) graduation month.";
    if (check("targetRole") && !p.targetRole) e.targetRole = "Choose a direction. You can change it anytime.";
    const urlOk = (u: string, host: string) => !u || new RegExp(`^https?://(www\\.)?${host}/`, "i").test(u);
    if (check("linkedin") && !urlOk(p.linkedin, "linkedin\\.com")) e.linkedin = "Use a full LinkedIn URL, e.g. https://www.linkedin.com/in/you";
    if (check("github") && !urlOk(p.github, "github\\.com")) e.github = "Use a full GitHub URL, e.g. https://github.com/you";
    return e;
}

type Step = { id: string; title: string; subtitle: string; required: (keyof Draft)[]; optional: boolean };

const STEPS: Step[] = [
    { id: "you", title: "Let's start with you", subtitle: "A few basics so CareerForge can speak to where you are.", required: ["name"], optional: false },
    { id: "studies", title: "Your studies", subtitle: "We use this to time your recommendations around graduation.", required: ["major", "graduationDate"], optional: false },
    { id: "direction", title: "Where you're headed", subtitle: "Pick a target role. Your skill gaps and learning roadmap are built from it.", required: ["targetRole"], optional: false },
    { id: "skills", title: "What you bring", subtitle: "Select the skills you already have. Honesty here makes your roadmap accurate.", required: [], optional: true },
    { id: "prefs", title: "Opportunities you want", subtitle: "These shape future job discovery and reminders.", required: [], optional: true },
    { id: "goals", title: "Your goals", subtitle: "In your own words. Your future self will appreciate this.", required: ["linkedin", "github"], optional: true },
    { id: "plan", title: "Your personalized plan", subtitle: "Here's what CareerForge put together from your answers.", required: [], optional: false },
];

export function OnboardingView() {
    const { data, ready } = useStore();
    if (!ready) return <div className="grid min-h-screen place-items-center"><div className="skeleton h-80 w-full max-w-xl rounded-2xl" /></div>;
    return <Wizard initial={data.profile} />;
}

function Wizard({ initial }: { initial: Profile | null }) {
    const { data } = useStore();
    const dispatch = useDispatch();
    const router = useRouter();
    const params = useSearchParams();
    const toast = useToast();
    const now = useNow();
    const editing = initial !== null;

    const [draft, setDraft] = useState<Draft>(() => {
        if (!initial) return EMPTY;
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { updatedAt, ...rest } = initial;
        return rest;
    });
    const [skills, setSkills] = useState<string[]>([]);
    const [errors, setErrors] = useState<Errors>({});
    const [step, setStep] = useState(() => {
        const s = Number(params.get("step"));
        return Number.isInteger(s) && s >= 0 && s < STEPS.length - 1 ? s : 0;
    });
    const [dir, setDir] = useState<1 | -1>(1);

    const set = <K extends keyof Draft>(k: K, v: Draft[K]) => {
        setDraft((d) => ({ ...d, [k]: v }));
        if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
    };
    const toggle = <K extends "interests" | "industries" | "workModes" | "opportunityTypes">(k: K, v: string) => {
        const list = draft[k] as string[];
        set(k, (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]) as Draft[K]);
    };

    const current = STEPS[step];
    const go = (to: number) => {
        setDir(to > step ? 1 : -1);
        setStep(to);
        window.scrollTo({ top: 0 });
    };
    const next = () => {
        const errs = validateProfile(draft, current.required);
        setErrors(errs);
        if (Object.keys(errs).length) return;
        if (step === STEPS.length - 2) finish(false);
        else go(step + 1);
    };

    const finish = (leave: boolean) => {
        const errs = validateProfile(draft);
        if (Object.keys(errs).length) {
            setErrors(errs);
            const first = STEPS.findIndex((s) => s.required.some((k) => errs[k]));
            if (first >= 0) go(first);
            toast("A couple of required answers are missing.", "error");
            return;
        }
        dispatch({ type: "profile/save", profile: { ...draft, name: draft.name.trim(), major: draft.major.trim() } });
        const existing = new Set(data.skills.map((s) => s.name.toLowerCase()));
        for (const s of skills) if (!existing.has(s.toLowerCase())) dispatch({ type: "skill/add", name: s, level: "Intermediate", status: "have" });
        if (leave) {
            toast("Profile saved.");
            router.push("/profile");
        } else go(STEPS.length - 1);
    };

    const roleSkills = draft.targetRole ? ROLE_SKILLS[draft.targetRole] ?? [] : [];
    const progress = Math.round((step / (STEPS.length - 1)) * 100);

    return (
        <div className="min-h-screen">
            <header className="mx-auto flex max-w-3xl items-center justify-between px-5 py-5">
                <Logo />
                <div className="flex items-center gap-2">
                    <ThemeToggle />
                    {editing ? (
                        <Link href="/profile" className="btn btn-ghost btn-sm">Cancel</Link>
                    ) : (
                        <Link href="/" className="btn btn-ghost btn-sm">Exit</Link>
                    )}
                </div>
            </header>

            <main className="mx-auto max-w-3xl px-5 pb-16">
                {/* progress */}
                <div className="mb-8">
                    <div className="mb-2 flex items-center justify-between text-xs text-ink-soft">
                        <span>Step {step + 1} of {STEPS.length}</span>
                        <span className="tabular-nums">{progress}%</span>
                    </div>
                    <div className="h-1 overflow-hidden rounded-full bg-surface-3" role="progressbar" aria-label="Onboarding progress" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
                        <div className="h-full rounded-full bg-gradient-to-r from-accent to-accent-2 transition-[width] duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)]" style={{ width: `${progress}%` }} />
                    </div>
                    <ol className="mt-3 hidden gap-1 sm:flex" aria-label="Steps">
                        {STEPS.map((s, i) => (
                            <li key={s.id} className="flex-1">
                                <button
                                    type="button"
                                    disabled={i > step && !editing || i === STEPS.length - 1}
                                    onClick={() => go(i)}
                                    aria-current={i === step ? "step" : undefined}
                                    className={`w-full truncate rounded-md px-1 py-1 text-[11px] font-medium transition ${i === step ? "text-ink" : i < step ? "text-accent" : "text-ink-soft/60"} enabled:hover:text-ink disabled:cursor-default`}
                                >
                                    {s.title.replace("Let's start with you", "You").replace("Your personalized plan", "Plan")}
                                </button>
                            </li>
                        ))}
                    </ol>
                </div>

                <section key={current.id} className="card p-6 sm:p-8" style={{ animation: `${dir > 0 ? "rise" : "pop"} 0.45s cubic-bezier(0.2,0.8,0.2,1) both` }} aria-labelledby="step-title">
                    <p className="eyebrow mb-2">{current.optional ? "Optional" : editing ? "Edit profile" : "Getting started"}</p>
                    <h1 id="step-title" className="text-2xl font-semibold tracking-tight sm:text-3xl">{current.title}</h1>
                    <p className="mt-2 text-ink-soft">{current.subtitle}</p>

                    <form
                        className="mt-8"
                        noValidate
                        onSubmit={(e) => {
                            e.preventDefault();
                            next();
                        }}
                    >
                        {current.id === "you" && (
                            <div className="grid gap-5">
                                <TextField label="What should we call you?" required value={draft.name} onChange={(e) => set("name", e.target.value)} error={errors.name} autoComplete="name" autoFocus />
                                <Choice label="Where are you right now?" options={EDUCATION_LEVELS} value={draft.educationLevel} onChange={(v) => set("educationLevel", v as EducationLevel)} />
                            </div>
                        )}

                        {current.id === "studies" && (
                            <div className="grid gap-5 sm:grid-cols-2">
                                <TextField label="University or institution" value={draft.university} onChange={(e) => set("university", e.target.value)} placeholder="e.g. Morgan State University" autoFocus />
                                <TextField label="Major / field of study" required value={draft.major} onChange={(e) => set("major", e.target.value)} error={errors.major} placeholder="e.g. Computer Science" />
                                <TextField label="Concentration (optional)" value={draft.concentration} onChange={(e) => set("concentration", e.target.value)} placeholder="e.g. Artificial Intelligence" />
                                <TextField label="Graduation (expected)" required type="month" value={draft.graduationDate} onChange={(e) => set("graduationDate", e.target.value)} error={errors.graduationDate} />
                            </div>
                        )}

                        {current.id === "direction" && (
                            <div className="grid gap-6">
                                <SelectField label="Target role" required value={draft.targetRole} onChange={(e) => set("targetRole", e.target.value)} error={errors.targetRole}>
                                    <option value="">Choose a role…</option>
                                    {TARGET_ROLES.map((r) => <option key={r}>{r}</option>)}
                                </SelectField>
                                <Chips label="Career interests" options={CAREER_INTERESTS} selected={draft.interests} onToggle={(v) => toggle("interests", v)} />
                                <Chips label="Preferred industries" options={INDUSTRIES} selected={draft.industries} onToggle={(v) => toggle("industries", v)} />
                            </div>
                        )}

                        {current.id === "skills" && (
                            <div className="grid gap-6">
                                <Choice label="Experience so far" options={EXPERIENCE_LEVELS} value={draft.experienceLevel} onChange={(v) => set("experienceLevel", v as ExperienceLevel)} />
                                {roleSkills.length > 0 ? (
                                    <Chips
                                        label={`Skills for ${draft.targetRole} you already have`}
                                        options={roleSkills.map((s) => s.name).filter((n) => !data.skills.some((x) => x.name.toLowerCase() === n.toLowerCase()))}
                                        selected={skills}
                                        onToggle={(v) => setSkills((s) => (s.includes(v) ? s.filter((x) => x !== v) : [...s, v]))}
                                        hint="Select only skills you could discuss in an interview. You can add more on the Skills page."
                                    />
                                ) : (
                                    <p className="text-sm text-ink-soft">Choose a target role first to see relevant skills.</p>
                                )}
                            </div>
                        )}

                        {current.id === "prefs" && (
                            <div className="grid gap-6">
                                <Chips label="Opportunity types" options={OPPORTUNITY_TYPES} selected={draft.opportunityTypes} onToggle={(v) => toggle("opportunityTypes", v)} />
                                <Chips label="Work arrangement" options={WORK_MODES} selected={draft.workModes} onToggle={(v) => toggle("workModes", v)} />
                                <TagInput label="Preferred locations" values={draft.locations} onChange={(v) => set("locations", v)} placeholder="e.g. Baltimore, MD, then press Enter" />
                                <TagInput label="Companies you admire" values={draft.targetCompanies} onChange={(v) => set("targetCompanies", v)} placeholder="e.g. Google, then press Enter" />
                            </div>
                        )}

                        {current.id === "goals" && (
                            <div className="grid gap-5 sm:grid-cols-2">
                                <TextArea className="sm:col-span-2" label="Goal for the next 6–12 months" rows={3} value={draft.shortTermGoal} onChange={(e) => set("shortTermGoal", e.target.value)} placeholder="e.g. Land a summer 2027 software engineering internship" />
                                <TextArea className="sm:col-span-2" label="Where you'd like to be in 3–5 years" rows={3} value={draft.longTermGoal} onChange={(e) => set("longTermGoal", e.target.value)} placeholder="e.g. Backend engineer working on large-scale systems" />
                                <TextField label="LinkedIn URL" type="url" value={draft.linkedin} onChange={(e) => set("linkedin", e.target.value)} error={errors.linkedin} placeholder="https://www.linkedin.com/in/you" />
                                <TextField label="GitHub URL" type="url" value={draft.github} onChange={(e) => set("github", e.target.value)} error={errors.github} placeholder="https://github.com/you" />
                            </div>
                        )}

                        {current.id === "plan" && <PlanSummary now={now} />}

                        {current.id !== "plan" && (
                            <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
                                <button type="button" className="btn btn-ghost" onClick={() => go(step - 1)} disabled={step === 0}>
                                    <Icon name="chevronRight" className="h-4 w-4 rotate-180" /> Back
                                </button>
                                <div className="flex flex-wrap gap-2">
                                    {current.optional && step < STEPS.length - 2 && (
                                        <button type="button" className="btn btn-ghost" onClick={() => go(step + 1)}>Skip for now</button>
                                    )}
                                    {editing && step < STEPS.length - 2 && (
                                        <button type="button" className="btn btn-secondary" onClick={() => finish(true)}>Save & close</button>
                                    )}
                                    <button type="submit" className="btn btn-primary">
                                        {step === STEPS.length - 2 ? (editing ? "Save & see plan" : "Build my plan") : "Continue"} <Icon name="arrowRight" className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        )}
                    </form>
                </section>
                <p className="mt-4 text-center text-xs text-ink-soft">Your answers are stored only in this browser until accounts are available. You can change them anytime.</p>
            </main>
        </div>
    );
}

function PlanSummary({ now }: { now: number }) {
    const { data } = useStore();
    const gap = useMemo(() => skillGap(data), [data]);
    const guides = useMemo(() => personalizedGuides(data.profile, now).filter((g) => g.reasons.length).slice(0, 3), [data.profile, now]);
    const p = data.profile;
    if (!p) return null;
    return (
        <div className="space-y-6">
            <div className="rounded-xl border border-line bg-surface-2 p-5">
                <p className="eyebrow mb-1">Direction</p>
                <p className="text-lg font-semibold">{p.targetRole}</p>
                <p className="text-sm text-ink-soft">{p.educationLevel} · {p.major}{p.concentration ? ` (${p.concentration})` : ""} · graduating {new Date(`${p.graduationDate}-01T00:00:00`).toLocaleDateString(undefined, { month: "long", year: "numeric" })}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-line p-5">
                    <p className="eyebrow mb-2">Core skill coverage</p>
                    <p className="text-3xl font-semibold tabular-nums">{gap.coverage}%</p>
                    <p className="mt-1 text-sm text-ink-soft">{gap.missingCore.length ? `To learn first: ${gap.missingCore.slice(0, 3).map((s) => s.name).join(", ")}` : "You cover every core skill for this role."}</p>
                </div>
                <div className="rounded-xl border border-line p-5">
                    <p className="eyebrow mb-2">Your first three steps</p>
                    <ol className="list-decimal space-y-1 pl-4 text-sm">
                        <li>Upload your resume and analyze it against a real posting</li>
                        <li>{gap.missingCore[0] ? `Start learning ${gap.missingCore[0].name}` : "Pick a portfolio project that shows your skills"}</li>
                        <li>Save three roles you&apos;re interested in to your tracker</li>
                    </ol>
                </div>
            </div>
            {guides.length > 0 && (
                <div>
                    <p className="eyebrow mb-2">Recommended reading</p>
                    <ul className="grid gap-2 sm:grid-cols-3">
                        {guides.map(({ guide, reasons }) => (
                            <li key={guide.id} className="rounded-xl border border-line p-4 text-sm">
                                <p className="font-semibold">{guide.title}</p>
                                <p className="mt-1 text-xs text-ink-soft">{reasons[0]}</p>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
            <div className="flex flex-wrap gap-3 border-t border-line pt-6">
                <Link href="/dashboard" className="btn btn-primary">Open my dashboard <Icon name="arrowRight" className="h-4 w-4" /></Link>
                <Link href="/roadmap" className="btn btn-secondary">View roadmap</Link>
            </div>
        </div>
    );
}

function Choice<T extends string>({ label, options, value, onChange }: { label: string; options: readonly T[]; value: T; onChange: (v: T) => void }) {
    return (
        <fieldset>
            <legend className="mb-2 text-sm font-semibold">{label}</legend>
            <div className="grid gap-2 sm:grid-cols-2" role="radiogroup">
                {options.map((o) => (
                    <button
                        type="button"
                        role="radio"
                        aria-checked={value === o}
                        key={o}
                        onClick={() => onChange(o)}
                        className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all duration-200 ${
                            value === o ? "border-accent bg-pineapple-soft shadow-[0_0_0_3px_color-mix(in_oklab,var(--accent)_18%,transparent)]" : "border-line-strong hover:border-accent/50 hover:bg-surface-2"
                        }`}
                    >
                        <span className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border ${value === o ? "border-accent" : "border-line-strong"}`}>
                            {value === o && <span className="h-2 w-2 rounded-full bg-accent" />}
                        </span>
                        {o}
                    </button>
                ))}
            </div>
        </fieldset>
    );
}

export function Chips({ label, options, selected, onToggle, hint }: { label: string; options: readonly string[]; selected: string[]; onToggle: (v: string) => void; hint?: ReactNode }) {
    return (
        <fieldset>
            <legend className="mb-2 text-sm font-semibold">{label}</legend>
            <div className="flex flex-wrap gap-2">
                {options.map((o) => {
                    const on = selected.includes(o);
                    return (
                        <button
                            type="button"
                            key={o}
                            aria-pressed={on}
                            onClick={() => onToggle(o)}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-all duration-200 active:scale-95 ${
                                on ? "border-accent bg-accent text-on-accent shadow-[0_4px_12px_-4px_var(--accent)]" : "border-line-strong text-ink-soft hover:border-accent/50 hover:text-ink"
                            }`}
                        >
                            {on && <Icon name="check" className="h-3.5 w-3.5" />}
                            {o}
                        </button>
                    );
                })}
            </div>
            {hint && <p className="mt-2 text-xs text-ink-soft">{hint}</p>}
        </fieldset>
    );
}

function TagInput({ label, values, onChange, placeholder }: { label: string; values: string[]; onChange: (v: string[]) => void; placeholder: string }) {
    const [text, setText] = useState("");
    const add = () => {
        const v = text.trim();
        if (v && !values.some((x) => x.toLowerCase() === v.toLowerCase()) && values.length < 15) onChange([...values, v]);
        setText("");
    };
    return (
        <div>
            <label className="mb-1.5 block text-sm font-semibold">
                {label}
                <input
                    className="input mt-1.5 font-normal"
                    value={text}
                    placeholder={placeholder}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === ",") {
                            e.preventDefault();
                            add();
                        }
                    }}
                    onBlur={add}
                />
            </label>
            {values.length > 0 && (
                <ul className="mt-2 flex flex-wrap gap-1.5">
                    {values.map((v) => (
                        <li key={v} className="chip">
                            {v}
                            <button type="button" onClick={() => onChange(values.filter((x) => x !== v))} aria-label={`Remove ${v}`} className="rounded-full text-ink-soft hover:text-ink">
                                <Icon name="x" className="h-3 w-3" />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
