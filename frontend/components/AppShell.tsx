"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { readiness, roadmap } from "@/lib/selectors";
import { useDerived, useDispatch, useStore } from "@/lib/store/StoreProvider";
import { Celebration } from "./Celebration";
import { CommandConsole, openForge } from "./hud/CommandConsole";
import { BootSequence, XpMeter } from "./hud/Hud";
import { NAV, SECONDARY_NAV, SECTION, type NavItem } from "./theme";
import { Skeleton } from "./ui/Bits";
import { Icon } from "./ui/Icon";
import { ProgressBar } from "./ui/Progress";

export function Logo({ className = "" }: { className?: string }) {
    return (
        <Link href="/" className={`group flex items-center gap-2.5 text-[15px] font-semibold tracking-tight ${className}`}>
            <span className="relative grid h-8 w-8 place-items-center overflow-hidden rounded-lg bg-gradient-to-br from-accent to-accent-2 text-on-accent shadow-[0_6px_16px_-6px_var(--accent)]" aria-hidden="true">
                <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 18 L10 8 L14 13 L20 4" />
                    <circle cx="20" cy="4" r="1.6" fill="currentColor" />
                </svg>
                <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
            </span>
            <span>
                CareerForge <span className="font-serif text-[17px] italic text-accent">AI</span>
            </span>
        </Link>
    );
}

function NavLink({ item, active, onNavigate }: { item: NavItem; active: boolean; onNavigate?: () => void }) {
    const c = SECTION[item.color];
    return (
        <Link
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={`group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-200 ${
                active ? "bg-surface-2 text-ink" : "text-ink-soft hover:bg-surface-2/60 hover:text-ink"
            }`}
        >
            {/* animated active indicator */}
            <span
                className={`absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full transition-all duration-300 ${active ? "opacity-100" : "scale-y-0 opacity-0"}`}
                style={{ background: c.hex }}
                aria-hidden="true"
            />
            <span className={`grid h-7 w-7 place-items-center rounded-md transition-all duration-200 ${active ? `${c.soft} ${c.ink}` : "group-hover:text-ink"}`}>
                <Icon name={item.icon} className="h-4 w-4 transition-transform duration-200 group-hover:scale-110" />
            </span>
            {item.label}
        </Link>
    );
}

export function ThemeToggle() {
    const { data } = useStore();
    const dispatch = useDispatch();
    const dark = data.settings.theme !== "light";
    return (
        <button
            className="btn btn-ghost btn-icon"
            onClick={() => dispatch({ type: "settings/update", settings: { theme: dark ? "light" : "dark" } })}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            title={dark ? "Light mode" : "Dark mode"}
        >
            <Icon name={dark ? "sun" : "moon"} className="h-4 w-4" />
        </button>
    );
}

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
    const pathname = usePathname();
    const { data } = useStore();
    const score = useDerived((d) => readiness(roadmap(d)));
    return (
        <div className="flex h-full flex-col gap-6">
            <div className="flex items-center justify-between pr-10 lg:pr-0">
                <Logo />
                <ThemeToggle />
            </div>
            <button onClick={() => { onNavigate?.(); openForge(); }} className="group flex items-center gap-3 rounded-lg border border-line bg-surface-2/60 px-3 py-2.5 text-left text-sm text-ink-soft transition hover:border-[var(--hud)]/50 hover:text-ink hover:shadow-[0_0_20px_-8px_var(--hud)]">
                <span className="relative grid h-6 w-6 place-items-center">
                    <span className="absolute inset-0 rounded-full bg-[var(--hud)]/20 blur-sm transition group-hover:bg-[var(--hud)]/40" />
                    <span className="relative h-2 w-2 rounded-full bg-[var(--hud)] shadow-[0_0_8px_var(--hud)]" />
                </span>
                <span className="flex-1">Ask Forge…</span>
                <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[10px]">Ctrl K</kbd>
            </button>
            <nav aria-label="Main" className="flex flex-col gap-0.5">
                <p className="eyebrow mb-2 px-3">Workspace</p>
                {NAV.map((item) => (
                    <NavLink key={item.href} item={item} active={pathname.startsWith(item.href)} onNavigate={onNavigate} />
                ))}
            </nav>
            <div className="mt-auto space-y-4">
                <Link href="/roadmap" onClick={onNavigate} className="card card-hover block space-y-4 p-4">
                    <div>
                        <div className="mb-2 flex items-center justify-between">
                            <p className="text-xs font-medium text-ink-soft">Career readiness</p>
                            <span className="text-sm font-semibold tabular-nums">{score}%</span>
                        </div>
                        <ProgressBar value={score} label={data.profile ? `${data.profile.name.split(" ")[0]}'s readiness` : "Career readiness"} color="bg-gradient-to-r from-accent to-accent-2" size="sm" showValue={false} />
                    </div>
                    <XpMeter />
                </Link>
                <nav aria-label="Account" className="flex flex-col gap-0.5 border-t border-line pt-3">
                    {SECONDARY_NAV.map((item) => (
                        <NavLink key={item.href} item={item} active={pathname.startsWith(item.href)} onNavigate={onNavigate} />
                    ))}
                </nav>
            </div>
        </div>
    );
}

export function AppShell({ children }: { children: ReactNode }) {
    const { ready } = useStore();
    const [open, setOpen] = useState(false);
    const pathname = usePathname();
    const current = [...NAV, ...SECONDARY_NAV].find((n) => pathname.startsWith(n.href));

    return (
        <div className="min-h-screen lg:grid lg:grid-cols-[256px_1fr]">
            <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-on-accent">
                Skip to content
            </a>

            {/* Desktop sidebar */}
            <aside className="glass sticky top-0 hidden h-screen overflow-y-auto border-y-0 border-l-0 px-3 py-5 lg:block">
                <Sidebar />
            </aside>

            {/* Mobile top bar + drawer */}
            <div className="glass sticky top-0 z-40 flex items-center justify-between border-x-0 border-t-0 px-4 py-3 lg:hidden">
                <Logo />
                <div className="flex items-center gap-1">
                    <button className="btn btn-ghost btn-icon" onClick={openForge} aria-label="Ask Forge"><Icon name="sparkles" className="h-4 w-4 text-[var(--hud)]" /></button>
                    <ThemeToggle />
                    <button className="btn btn-secondary btn-icon" onClick={() => setOpen(true)} aria-label="Open navigation" aria-expanded={open}>
                        <Icon name="menu" className="h-4 w-4" />
                    </button>
                </div>
            </div>
            {open && (
                <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
                    <button className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} aria-label="Close navigation" />
                    <div className="absolute inset-y-0 left-0 w-[min(85vw,300px)] overflow-y-auto border-r border-line bg-surface px-3 py-5 shadow-[var(--shadow-lift)] motion-safe:animate-[slide-in_0.3s_cubic-bezier(0.2,0.8,0.2,1)]">
                        <button className="btn btn-ghost btn-icon absolute right-3 top-5" onClick={() => setOpen(false)} aria-label="Close navigation">
                            <Icon name="x" className="h-4 w-4" />
                        </button>
                        <Sidebar onNavigate={() => setOpen(false)} />
                    </div>
                </div>
            )}

            <main id="main" className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10" aria-label={current?.label}>
                {/* keyed by route so each page gets a gentle entrance transition */}
                <div key={pathname} className="motion-safe:animate-rise">{ready ? children : <Skeleton />}</div>
            </main>
            <Celebration />
            <CommandConsole />
            <div className="hud-scan" aria-hidden="true" />
            {ready && <BootSequence />}
        </div>
    );
}
