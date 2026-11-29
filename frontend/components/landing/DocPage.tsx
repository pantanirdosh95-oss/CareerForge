import Link from "next/link";
import type { ReactNode } from "react";

export function DocPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
    return (
        <div className="min-h-screen">
            <header className="mx-auto flex max-w-3xl items-center justify-between px-5 py-6">
                <Link href="/" className="text-sm font-semibold">← CareerForge AI</Link>
            </header>
            <main className="mx-auto max-w-3xl px-5 pb-24">
                <h1 className="text-4xl font-semibold tracking-tight">{title}</h1>
                <p className="mt-2 text-sm text-ink-soft">Last updated {updated}</p>
                <div className="mt-10 space-y-6 leading-relaxed text-ink-soft [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-ink [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-ink">
                    {children}
                </div>
            </main>
        </div>
    );
}
