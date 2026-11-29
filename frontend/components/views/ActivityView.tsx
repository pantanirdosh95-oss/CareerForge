"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { weeklyActivity } from "@/lib/selectors";
import { useStore } from "@/lib/store/StoreProvider";
import type { ActivityType } from "@/lib/types";
import { useNow } from "@/lib/useNow";
import { ColumnChart } from "../charts";
import { EmptyState, PageHeader, SectionTitle, Segmented, formatDate, timeAgo } from "../ui/Bits";
import { Icon, type IconName } from "../ui/Icon";

const TYPE_META: Record<ActivityType, { label: string; icon: IconName; bg: string }> = {
    application: { label: "Applications", icon: "briefcase", bg: "bg-sky-soft" },
    status: { label: "Status changes", icon: "refresh", bg: "bg-sky-soft" },
    resume: { label: "Resumes", icon: "file", bg: "bg-rose-soft" },
    analysis: { label: "Analyses", icon: "target", bg: "bg-rose-soft" },
    skill: { label: "Skills", icon: "sprout", bg: "bg-emerald-soft" },
    learning: { label: "Learning", icon: "book", bg: "bg-emerald-soft" },
    interview: { label: "Interview practice", icon: "mic", bg: "bg-amber-soft" },
    profile: { label: "Profile", icon: "user", bg: "bg-pineapple-soft" },
    milestone: { label: "Milestones", icon: "trophy", bg: "bg-gold-soft" },
};

export function ActivityIcon({ type }: { type: ActivityType }) {
    const m = TYPE_META[type];
    return (
        <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line ${m.bg}`} title={m.label}>
            <Icon name={m.icon} className="h-4 w-4" />
        </span>
    );
}

type Filter = "all" | "applications" | "resumes" | "growth" | "milestones";
const FILTERS: Record<Filter, ActivityType[] | null> = {
    all: null,
    applications: ["application", "status"],
    resumes: ["resume", "analysis"],
    growth: ["skill", "learning", "interview", "profile"],
    milestones: ["milestone"],
};

export function ActivityView() {
    const { data } = useStore();
    const now = useNow();
    const [filter, setFilter] = useState<Filter>("all");

    const items = useMemo(() => {
        const types = FILTERS[filter];
        return types ? data.activity.filter((a) => types.includes(a.type)) : data.activity;
    }, [data.activity, filter]);

    // group by day for a timeline feel
    const groups = useMemo(() => {
        const map = new Map<string, typeof items>();
        for (const a of items) {
            const key = new Date(a.at).toDateString();
            map.set(key, [...(map.get(key) ?? []), a]);
        }
        return [...map.entries()];
    }, [items]);

    const weeks = useMemo(() => weeklyActivity(data, now, 12), [data, now]);
    const counts = useMemo(() => {
        const c: Partial<Record<ActivityType, number>> = {};
        for (const a of data.activity) c[a.type] = (c[a.type] ?? 0) + 1;
        return c;
    }, [data.activity]);

    return (
        <div className="space-y-8">
            <PageHeader color="pineapple" icon="activity" title="Activity" subtitle="Every meaningful step you take is recorded here automatically, so you can see how far you've come." />

            <section className="grid gap-6 lg:grid-cols-[1fr_300px]">
                <div className="card p-6">
                    <SectionTitle>Actions per week</SectionTitle>
                    <ColumnChart
                        title="Actions per week, last 12 weeks"
                        data={weeks.map((w) => ({ key: w.from, value: w.count, label: formatDate(w.from, { month: "short", day: "numeric" }) }))}
                    />
                </div>
                <div className="card p-6">
                    <SectionTitle>By type</SectionTitle>
                    <ul className="space-y-2 text-sm">
                        {(Object.keys(TYPE_META) as ActivityType[]).map((t) => (
                            <li key={t} className="flex items-center gap-2">
                                <ActivityIcon type={t} />
                                <span className="flex-1">{TYPE_META[t].label}</span>
                                <span className="font-semibold tabular-nums">{counts[t] ?? 0}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            <section className="card p-6">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-base font-semibold">History</h2>
                    <Segmented
                        label="Filter activity"
                        value={filter}
                        onChange={setFilter}
                        options={[
                            { value: "all", label: "All" },
                            { value: "applications", label: "Applications" },
                            { value: "resumes", label: "Resumes" },
                            { value: "growth", label: "Growth" },
                            { value: "milestones", label: "Milestones" },
                        ]}
                    />
                </div>
                {groups.length === 0 ? (
                    <EmptyState icon="activity" title="No activity yet">
                        Add an application, upload a resume or practice a question. It&apos;ll appear here.{" "}
                        <Link href="/dashboard" className="font-semibold underline">Go to dashboard</Link>
                    </EmptyState>
                ) : (
                    <div className="space-y-6">
                        {groups.map(([day, list]) => (
                            <div key={day}>
                                <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-ink-soft">{formatDate(list[0].at, { weekday: "long", month: "short", day: "numeric" })}</h3>
                                <ol className="relative space-y-3 border-l-2 border-dashed border-line pl-6">
                                    {list.map((a) => (
                                        <li key={a.id} className="relative flex items-center gap-3 text-sm">
                                            <span className="absolute -left-[34px]"><ActivityIcon type={a.type} /></span>
                                            <span className="flex-1">
                                                {a.href ? <Link href={a.href} className="hover:underline">{a.message}</Link> : a.message}
                                            </span>
                                            <time className="shrink-0 text-xs text-ink-soft" dateTime={new Date(a.at).toISOString()}>{now ? timeAgo(a.at, now) : ""}</time>
                                        </li>
                                    ))}
                                </ol>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
