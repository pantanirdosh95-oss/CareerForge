"use client";

import Link from "next/link";
import { useState } from "react";
import { PROJECTS } from "@/lib/content/projects";
import { Icon } from "../ui/Icon";

const ROLES = ["Frontend Developer", "Backend Developer", "Full-Stack Developer", "Data Analyst", "Data Scientist / ML Engineer", "DevOps / Cloud Engineer", "UX / Product Designer", "Product Manager", "Cybersecurity Analyst"];
const SHORT: Record<string, string> = {
    "Frontend Developer": "Frontend", "Backend Developer": "Backend", "Full-Stack Developer": "Full-stack", "Data Analyst": "Data analyst",
    "Data Scientist / ML Engineer": "ML / AI", "DevOps / Cloud Engineer": "DevOps", "UX / Product Designer": "UX design", "Product Manager": "Product", "Cybersecurity Analyst": "Security",
};

/** Landing preview of the Project Lab: pick a role, see projects that strengthen a candidate. */
export function ProjectShowcase() {
    const [role, setRole] = useState(ROLES[0]);
    const order = { Beginner: 0, Intermediate: 1, Advanced: 2 } as const;
    const list = PROJECTS.filter((p) => p.roles.includes(role)).sort((a, b) => order[a.level] - order[b.level]).slice(0, 3);

    return (
        <div>
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Choose a role">
                {ROLES.map((r) => (
                    <button key={r} role="tab" aria-selected={r === role} onClick={() => setRole(r)}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${r === role ? "border-accent/60 bg-accent/15 text-accent-ink" : "border-line-strong text-ink-soft hover:text-ink"}`}>
                        {SHORT[r]}
                    </button>
                ))}
            </div>
            <ol key={role} className="mt-6 grid gap-4 md:grid-cols-3" role="tabpanel">
                {list.map((p, i) => (
                    <li key={p.id} className="card flex flex-col p-5" style={{ animation: `rise 0.45s cubic-bezier(0.2,0.8,0.2,1) ${i * 70}ms both` }}>
                        <div className="flex items-center justify-between text-xs">
                            <span className="chip">Step {i + 1}</span>
                            <span className="font-semibold text-ink-soft">{p.level} · ~{p.weeks} wk</span>
                        </div>
                        <h3 className="mt-3 font-semibold leading-snug">{p.title}</h3>
                        <p className="mt-1 text-sm text-ink-soft">{p.pitch}</p>
                        <p className="mt-3 rounded-lg bg-accent/10 px-3 py-2 text-xs leading-relaxed"><span className="font-semibold text-accent-ink">Why it stands out: </span>{p.why}</p>
                        <div className="mt-auto flex flex-wrap gap-1 pt-4">
                            {p.skills.slice(0, 4).map((s) => <span key={s} className="chip text-[11px]">{s}</span>)}
                        </div>
                    </li>
                ))}
            </ol>
            <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link href="/projects" className="btn btn-secondary">Open the Project Lab <Icon name="arrowRight" className="h-4 w-4" /></Link>
                <p className="text-xs text-ink-soft">Inside the app, recommendations are ranked by the exact skills your target role is missing.</p>
            </div>
        </div>
    );
}
