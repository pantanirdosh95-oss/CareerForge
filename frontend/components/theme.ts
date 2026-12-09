import type { IconName } from "./ui/Icon";
import type { SectionColor } from "@/lib/selectors";
import type { ApplicationStatus } from "@/lib/types";

/** Static class strings per section color (written out in full so Tailwind can see them). */
export const SECTION: Record<SectionColor, { bg: string; soft: string; ink: string; fill: string; hex: string }> = {
    sunset: { bg: "bg-sunset", soft: "bg-sunset-soft", ink: "text-sunset-ink", fill: "fill-sunset", hex: "var(--color-sunset)" },
    sky: { bg: "bg-sky", soft: "bg-sky-soft", ink: "text-sky-ink", fill: "fill-sky", hex: "var(--color-sky)" },
    rose: { bg: "bg-rose", soft: "bg-rose-soft", ink: "text-rose-ink", fill: "fill-rose", hex: "var(--color-rose)" },
    emerald: { bg: "bg-emerald", soft: "bg-emerald-soft", ink: "text-emerald-ink", fill: "fill-emerald", hex: "var(--color-emerald)" },
    amber: { bg: "bg-amber", soft: "bg-amber-soft", ink: "text-amber-ink", fill: "fill-amber", hex: "var(--color-amber)" },
    teal: { bg: "bg-teal", soft: "bg-teal-soft", ink: "text-teal-ink", fill: "fill-teal", hex: "var(--color-teal)" },
    gold: { bg: "bg-gold", soft: "bg-gold-soft", ink: "text-gold-ink", fill: "fill-gold", hex: "var(--color-gold)" },
};

export type NavItem = { href: string; label: string; icon: IconName; color: SectionColor };

export const NAV: NavItem[] = [
    { href: "/dashboard", label: "Dashboard", icon: "home", color: "sunset" },
    { href: "/roadmap", label: "Roadmap", icon: "map", color: "gold" },
    { href: "/applications", label: "Applications", icon: "briefcase", color: "sky" },
    { href: "/resumes", label: "Resumes", icon: "file", color: "rose" },
    { href: "/skills", label: "Skills", icon: "sprout", color: "emerald" },
    { href: "/projects", label: "Project Lab", icon: "lightbulb", color: "gold" },
    { href: "/interview", label: "Interview Prep", icon: "mic", color: "amber" },
    { href: "/career-center", label: "Career Center", icon: "compass", color: "teal" },
    { href: "/reflections", label: "Reflections", icon: "feather", color: "gold" },
    { href: "/activity", label: "Activity", icon: "activity", color: "sunset" },
];

export const SECONDARY_NAV: NavItem[] = [
    { href: "/profile", label: "Profile", icon: "user", color: "sunset" },
    { href: "/settings", label: "Settings", icon: "settings", color: "sunset" },
];

/**
 * Status identity. Colors were checked with a colorblind-safety validator: 8 hues can't
 * all be told apart by color alone, so every status ALWAYS shows its label and symbol too.
 */
export const STATUS_META: Record<ApplicationStatus, { hex: string; soft: string; text: string; symbol: string; hint: string }> = {
    Draft: { hex: "#94a3b8", soft: "bg-slate-500/15", text: "text-slate-800 dark:text-slate-300", symbol: "✎", hint: "Saved, not sent yet" },
    Applied: { hex: "#60a5fa", soft: "bg-blue-500/15", text: "text-blue-800 dark:text-blue-300", symbol: "➤", hint: "Application sent" },
    Pending: { hex: "#fbbf24", soft: "bg-yellow-500/15", text: "text-yellow-800 dark:text-yellow-300", symbol: "⏳", hint: "Waiting to hear back" },
    "Under Review": { hex: "#a78bfa", soft: "bg-violet-500/15", text: "text-violet-800 dark:text-violet-300", symbol: "◎", hint: "Being reviewed / screened" },
    Interview: { hex: "#fb923c", soft: "bg-orange-500/15", text: "text-orange-800 dark:text-orange-300", symbol: "☏", hint: "Interview scheduled or done" },
    Offer: { hex: "#34d399", soft: "bg-green-500/15", text: "text-green-800 dark:text-green-300", symbol: "★", hint: "Offer received" },
    Accepted: { hex: "#2dd4bf", soft: "bg-teal-500/15", text: "text-teal-800 dark:text-teal-300", symbol: "✓", hint: "You accepted the offer" },
    Rejected: { hex: "#f87171", soft: "bg-red-500/15", text: "text-red-800 dark:text-red-300", symbol: "✕", hint: "Not moving forward" },
};/**
 * Status identity. The pipeline reads as neutral steps of the ink ramp until something
 * matters: Interview carries the gold accent, Offer/Accepted are positive, Rejected negative.
 * Every status ALWAYS shows its label and symbol too, so nothing relies on color alone.
 */
export const STATUS_META: Record<ApplicationStatus, { hex: string; soft: string; text: string; symbol: string; hint: string }> = {
    Draft: { hex: "#5c6475", soft: "bg-surface-2", text: "text-ink-soft", symbol: "✎", hint: "Saved, not sent yet" },
    Applied: { hex: "#7a8296", soft: "bg-surface-2", text: "text-ink", symbol: "→", hint: "Application sent" },
    Pending: { hex: "#8f97a8", soft: "bg-surface-2", text: "text-ink", symbol: "◷", hint: "Waiting to hear back" },
    "Under Review": { hex: "#a3a9b8", soft: "bg-surface-2", text: "text-ink", symbol: "◎", hint: "Being reviewed / screened" },
    Interview: { hex: "#ffc93c", soft: "bg-accent/15", text: "text-accent-ink", symbol: "●", hint: "Interview scheduled or done" },
    Offer: { hex: "#4cc38a", soft: "bg-emerald-soft", text: "text-emerald-ink", symbol: "★", hint: "Offer received" },
    Accepted: { hex: "#2f9e6e", soft: "bg-emerald-soft", text: "text-emerald-ink", symbol: "✓", hint: "You accepted the offer" },
    Rejected: { hex: "#e5484d", soft: "bg-danger/10", text: "text-danger", symbol: "✕", hint: "Not moving forward" },
};
