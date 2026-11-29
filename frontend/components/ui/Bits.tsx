"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { SectionColor } from "@/lib/selectors";
import type { ApplicationStatus } from "@/lib/types";
import { SECTION, STATUS_META } from "../theme";
import { Tilt } from "../fx/Tilt";
import { Icon, type IconName } from "./Icon";

export function PageHeader({
    title, subtitle, color, icon, actions, eyebrow,
}: {
    title: string;
    subtitle: string;
    color: SectionColor;
    icon: IconName;
    actions?: ReactNode;
    eyebrow?: string;
}) {
    const c = SECTION[color];
    return (
        <header className="relative mb-8 motion-safe:animate-rise">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex items-start gap-4">
                    <div className={`relative grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-line ${c.soft} ${c.ink}`}>
                        <Icon name={icon} className="h-6 w-6" />
                        <span className="absolute inset-0 rounded-xl" style={{ boxShadow: `0 0 28px -6px ${c.hex}` }} aria-hidden="true" />
                    </div>
                    <div>
                        {eyebrow && <p className="eyebrow mb-1">{eyebrow}</p>}
                        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
                        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">{subtitle}</p>
                    </div>
                </div>
                {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
            </div>
            <div className="mt-6 h-px w-full bg-gradient-to-r from-transparent via-line-strong to-transparent" aria-hidden="true" />
        </header>
    );
}

export function StatusBadge({ status, className = "" }: { status: ApplicationStatus; className?: string }) {
    const m = STATUS_META[status];
    return (
        <span className={`chip ${m.soft} ${m.text} ${className}`} title={m.hint}>
            <span aria-hidden="true">{m.symbol}</span>
            {status}
        </span>
    );
}

/** Counts up to the value once when it changes (respects reduced motion via CSS-free check). */
export function AnimatedNumber({ value, suffix = "" }: { value: number; suffix?: string }) {
    const [shown, setShown] = useState(value);
    const from = useRef(value);
    useEffect(() => {
        const start = from.current;
        if (start === value) return;
        const reduce =
            window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("reduce-motion");
        if (reduce) {
            from.current = value;
            requestAnimationFrame(() => setShown(value));
            return;
        }
        const t0 = performance.now();
        let raf = 0;
        const tick = (t: number) => {
            const p = Math.min(1, (t - t0) / 600);
            const eased = 1 - Math.pow(1 - p, 3);
            setShown(Math.round(start + (value - start) * eased));
            if (p < 1) raf = requestAnimationFrame(tick);
            else from.current = value;
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [value]);
    return (
        <span className="tabular-nums">
            {shown}
            {suffix}
        </span>
    );
}

export function StatCard({
    label, value, color, icon, hint, href,
}: {
    label: string;
    value: ReactNode;
    color: SectionColor;
    icon: IconName;
    hint?: string;
    href?: string;
}) {
    const c = SECTION[color];
    const body = (
        <>
            <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-ink-soft">{label}</span>
                <span className={`grid h-7 w-7 place-items-center rounded-lg ${c.soft} ${c.ink}`}>
                    <Icon name={icon} className="h-3.5 w-3.5" />
                </span>
            </div>
            <p className="mt-2 text-2xl font-semibold tracking-tight">
                {typeof value === "number" ? <AnimatedNumber value={value} /> : value}
            </p>
            {hint && <p className="mt-0.5 text-xs text-ink-soft">{hint}</p>}
            <span className="absolute inset-x-4 bottom-0 h-px opacity-60" style={{ background: `linear-gradient(90deg, transparent, ${c.hex}, transparent)` }} aria-hidden="true" />
        </>
    );
    return (
        <Tilt max={10} className="rounded-xl">
            {href ? (
                <Link href={href} className="card card-hover relative block overflow-hidden p-4">
                    {body}
                </Link>
            ) : (
                <div className="card relative overflow-hidden p-4">{body}</div>
            )}
        </Tilt>
    );
}

export function EmptyState({
    icon, title, children, action, color = "pineapple",
}: {
    icon: IconName;
    title: string;
    children: ReactNode;
    action?: ReactNode;
    color?: SectionColor;
}) {
    const c = SECTION[color];
    return (
        <div className="rounded-2xl border border-dashed border-line-strong bg-surface/40 px-6 py-12 text-center">
            <div className={`mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-line ${c.soft} ${c.ink} motion-safe:animate-float`}>
                <Icon name={icon} className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-base font-semibold">{title}</h3>
            <div className="mx-auto mt-1 max-w-md text-sm text-ink-soft">{children}</div>
            {action && <div className="mt-5 flex justify-center">{action}</div>}
        </div>
    );
}

export function SectionTitle({ children, action, id }: { children: ReactNode; action?: ReactNode; id?: string }) {
    return (
        <div className="mb-4 flex items-center justify-between gap-3" id={id}>
            <h2 className="text-base font-semibold tracking-tight">{children}</h2>
            {action}
        </div>
    );
}

/** Collapsible section built on <details>, keyboard accessible by default. */
export function Expandable({ title, children, defaultOpen = false, className = "" }: { title: ReactNode; children: ReactNode; defaultOpen?: boolean; className?: string }) {
    return (
        <details open={defaultOpen} className={`group rounded-xl border border-line bg-surface-2/60 ${className}`}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-semibold [&::-webkit-details-marker]:hidden">
                {title}
                <Icon name="chevronDown" className="h-4 w-4 shrink-0 text-ink-soft transition-transform duration-300 group-open:rotate-180" />
            </summary>
            <div className="border-t border-line px-4 py-3 text-sm">{children}</div>
        </details>
    );
}

/** Segmented control used for view switchers and tabs. */
export function Segmented<T extends string>({
    options, value, onChange, label,
}: {
    options: { value: T; label: string; icon?: IconName }[];
    value: T;
    onChange: (v: T) => void;
    label: string;
}) {
    return (
        <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap gap-0.5 rounded-xl border border-line bg-surface-2 p-1">
            {options.map((o) => (
                <button
                    key={o.value}
                    role="radio"
                    aria-checked={value === o.value}
                    onClick={() => onChange(o.value)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 ${
                        value === o.value ? "bg-surface text-ink shadow-[var(--shadow-sticker)] ring-1 ring-line-strong" : "text-ink-soft hover:text-ink"
                    }`}
                >
                    {o.icon && <Icon name={o.icon} className="h-3.5 w-3.5" />}
                    {o.label}
                </button>
            ))}
        </div>
    );
}

export function useConfirm() {
    const [pending, setPending] = useState<{ title: string; message: ReactNode; confirmLabel?: string; onConfirm: () => void } | null>(null);
    return {
        ask: (p: NonNullable<typeof pending>) => setPending(p),
        props: {
            open: pending !== null,
            title: pending?.title ?? "",
            message: pending?.message ?? "",
            confirmLabel: pending?.confirmLabel,
            onConfirm: () => {
                pending?.onConfirm();
                setPending(null);
            },
            onCancel: () => setPending(null),
        },
    };
}

export function Skeleton() {
    return (
        <div className="space-y-6" aria-busy="true" aria-label="Loading your data">
            <div className="skeleton h-20 rounded-2xl" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="skeleton h-28 rounded-2xl" />
                ))}
            </div>
            <div className="skeleton h-64 rounded-2xl" />
        </div>
    );
}

export function formatDate(ts: number | string, opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" }) {
    const d = typeof ts === "string" ? new Date(`${ts}T00:00:00`) : new Date(ts);
    return d.toLocaleDateString(undefined, opts);
}

export function timeAgo(ts: number, now: number) {
    const s = Math.round((now - ts) / 1000);
    if (s < 60) return "just now";
    const m = Math.round(s / 60);
    if (m < 60) return `${m}m ago`;
    const h = Math.round(m / 60);
    if (h < 24) return `${h}h ago`;
    const d = Math.round(h / 24);
    if (d < 30) return `${d}d ago`;
    return formatDate(ts);
}
