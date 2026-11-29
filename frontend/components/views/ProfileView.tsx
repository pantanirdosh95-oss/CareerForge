"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { profileCompleteness } from "@/lib/selectors";
import { useStore } from "@/lib/store/StoreProvider";
import { EmptyState, PageHeader } from "../ui/Bits";
import { Icon } from "../ui/Icon";
import { ProgressBar } from "../ui/Progress";

function Section({ title, step, children }: { title: string; step: number; children: ReactNode }) {
    return (
        <section className="card p-6">
            <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-semibold">{title}</h2>
                <Link href={`/onboarding?step=${step}`} className="btn btn-ghost btn-sm"><Icon name="edit" className="h-4 w-4" /> Edit</Link>
            </div>
            <dl className="grid gap-4 sm:grid-cols-2">{children}</dl>
        </section>
    );
}

function Item({ label, value }: { label: string; value: ReactNode }) {
    const empty = value === "" || (Array.isArray(value) && value.length === 0);
    return (
        <div>
            <dt className="text-xs font-medium text-ink-soft">{label}</dt>
            <dd className="mt-0.5 text-sm">
                {empty ? <span className="text-ink-soft/70">Not set</span> : Array.isArray(value) ? (
                    <span className="flex flex-wrap gap-1.5">{value.map((v) => <span key={String(v)} className="chip">{v}</span>)}</span>
                ) : value}
            </dd>
        </div>
    );
}

export function ProfileView() {
    const { data } = useStore();
    const p = data.profile;

    if (!p) {
        return (
            <div>
                <PageHeader color="pineapple" icon="user" title="Your profile" subtitle="Tell CareerForge about yourself to personalize your roadmap and guidance." />
                <EmptyState icon="user" title="No profile yet" action={<Link href="/onboarding" className="btn btn-primary">Start onboarding <Icon name="arrowRight" className="h-4 w-4" /></Link>}>
                    A short, guided setup (about 5 minutes) tailors your dashboard, roadmap and skill plan.
                </EmptyState>
            </div>
        );
    }

    const completeness = Math.round(profileCompleteness(p) * 100);
    const grad = /^\d{4}-\d{2}$/.test(p.graduationDate)
        ? new Date(`${p.graduationDate}-01T00:00:00`).toLocaleDateString(undefined, { month: "long", year: "numeric" })
        : "";

    return (
        <div className="space-y-6">
            <PageHeader color="pineapple" icon="user" eyebrow="Profile" title={p.name} subtitle={`${p.educationLevel}${p.university ? ` at ${p.university}` : ""} · aiming for ${p.targetRole}`} />

            <div className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                <div className="flex-1">
                    <ProgressBar value={completeness} label="Profile completeness" color="bg-gradient-to-r from-accent to-accent-2" />
                </div>
                <p className="text-xs text-ink-soft sm:max-w-xs">Counts name, university, major, graduation date, target role and at least one interest.</p>
            </div>

            <Section title="About you" step={0}>
                <Item label="Name" value={p.name} />
                <Item label="Stage" value={p.educationLevel} />
            </Section>
            <Section title="Studies" step={1}>
                <Item label="University" value={p.university} />
                <Item label="Major" value={p.major} />
                <Item label="Concentration" value={p.concentration} />
                <Item label="Graduation" value={grad} />
            </Section>
            <Section title="Direction" step={2}>
                <Item label="Target role" value={p.targetRole} />
                <Item label="Interests" value={p.interests} />
                <Item label="Industries" value={p.industries} />
            </Section>
            <Section title="Experience" step={3}>
                <Item label="Experience level" value={p.experienceLevel} />
                <Item label="Skills" value={<Link href="/skills" className="text-accent underline-offset-4 hover:underline">{data.skills.filter((s) => s.status === "have").length} recorded. Manage on Skills</Link>} />
            </Section>
            <Section title="Opportunity preferences" step={4}>
                <Item label="Opportunity types" value={p.opportunityTypes} />
                <Item label="Work arrangement" value={p.workModes} />
                <Item label="Locations" value={p.locations} />
                <Item label="Companies" value={p.targetCompanies} />
            </Section>
            <Section title="Goals & links" step={5}>
                <Item label="Next 6–12 months" value={p.shortTermGoal} />
                <Item label="3–5 years" value={p.longTermGoal} />
                <Item label="LinkedIn" value={p.linkedin ? <a href={p.linkedin} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">{p.linkedin}</a> : ""} />
                <Item label="GitHub" value={p.github ? <a href={p.github} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">{p.github}</a> : ""} />
            </Section>
            <p className="flex items-center gap-2 text-xs text-ink-soft"><Icon name="lock" className="h-3.5 w-3.5" /> Stored only in this browser until accounts are available.</p>
        </div>
    );
}
