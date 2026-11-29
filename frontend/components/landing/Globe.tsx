"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { Icon, type IconName } from "../ui/Icon";

type Place = {
    id: string;
    country: string;
    city: string;
    lat: number;
    lon: number;
    question: string;
    answer: string;
    feature: string;
    href: string;
    icon: IconName;
};

// Common questions students ask around the world, paired with how CareerForge helps.
// These are representative examples, not quotes from specific people.
const PLACES: Place[] = [
    { id: "in", country: "India", city: "Bengaluru", lat: 12.97, lon: 77.59, question: "Thousands apply for the same internship. How do I stand out?", answer: "Compare your resume against each posting, close the keyword gaps you genuinely can, and tailor the top third for every role.", feature: "Resume analysis", href: "/resumes", icon: "file" },
    { id: "ng", country: "Nigeria", city: "Lagos", lat: 6.52, lon: 3.38, question: "Local internships are scarce. How do I build experience?", answer: "Your learning roadmap turns each missing skill into a portfolio project, so you have real work to show, wherever you are.", feature: "Skills & projects", href: "/skills", icon: "sprout" },
    { id: "br", country: "Brazil", city: "São Paulo", lat: -23.55, lon: -46.63, question: "How do I prepare for interviews in English, my second language?", answer: "Practice answers with the STAR editor, check length and structure, then rehearse them out loud until they feel natural.", feature: "Interview prep", href: "/interview", icon: "mic" },
    { id: "de", country: "Germany", city: "Berlin", lat: 52.52, lon: 13.4, question: "Which skills do employers actually want for my target role?", answer: "Pick a role and see the core and bonus skills it needs, which ones you already have, and what to learn first.", feature: "Skill gap analysis", href: "/skills", icon: "target" },
    { id: "gb", country: "United Kingdom", city: "London", lat: 51.5, lon: -0.13, question: "I'm applying to dozens of graduate schemes. How do I keep track?", answer: "One tracker for every application, with deadlines and follow-up reminders, in cards, list, timeline or Kanban view.", feature: "Application tracker", href: "/applications", icon: "briefcase" },
    { id: "ph", country: "Philippines", city: "Manila", lat: 14.6, lon: 120.98, question: "I don't know where to start with my career plan.", answer: "A short onboarding builds a ten-stage roadmap from where you are today, with exactly one clear next step.", feature: "Career roadmap", href: "/onboarding", icon: "map" },
    { id: "ca", country: "Canada", city: "Toronto", lat: 43.65, lon: -79.38, question: "How do I follow up with a recruiter without being annoying?", answer: "Set a follow-up date on any application. CareerForge reminds you at the right time, with tips on what to write.", feature: "Smart reminders", href: "/applications", icon: "bell" },
    { id: "jp", country: "Japan", city: "Tokyo", lat: 35.68, lon: 139.69, question: "How should I talk about group projects in interviews?", answer: "Feedback flags when you say “we” more than “I”, so your own contribution comes through clearly.", feature: "Answer feedback", href: "/interview", icon: "quote" },
    { id: "ke", country: "Kenya", city: "Nairobi", lat: -1.29, lon: 36.82, question: "Constant rejections are wearing me down.", answer: "See where applications stall to spot patterns, and take a moment with a Stoic reflection when it's hard.", feature: "Reflections", href: "/reflections", icon: "feather" },
    { id: "mx", country: "Mexico", city: "Mexico City", lat: 19.43, lon: -99.13, question: "Can applicant tracking systems even read my resume?", answer: "Eleven format checks catch common problems, from missing sections to paragraphs that should be bullets.", feature: "Format checks", href: "/resumes", icon: "search" },
    { id: "au", country: "Australia", city: "Sydney", lat: -33.87, lon: 151.21, question: "How do I balance job hunting with exams?", answer: "Weekly goals you set yourself, sized for your schedule. Steady progress without the burnout.", feature: "Weekly goals", href: "/dashboard", icon: "calendar" },
    { id: "us", country: "United States", city: "New York", lat: 40.71, lon: -74.0, question: "What should I build with limited experience?", answer: "Get project ideas matched to the exact skills your target role is missing, so every project moves you forward.", feature: "Project ideas", href: "/skills", icon: "lightbulb" },
];

const D2R = Math.PI / 180;
const SIZE = 440;
const R = 190;
const C = SIZE / 2;

/** Orthographic projection with yaw (lon) and pitch rotation. Returns screen x/y and depth z. */
function project(lat: number, lon: number, yaw: number, pitch: number) {
    const l = (lon + yaw) * D2R, p = lat * D2R, t = pitch * D2R;
    const x0 = Math.cos(p) * Math.sin(l);
    const y0 = Math.sin(p);
    const z0 = Math.cos(p) * Math.cos(l);
    const y = y0 * Math.cos(t) - z0 * Math.sin(t);
    const z = y0 * Math.sin(t) + z0 * Math.cos(t);
    return { x: C + R * x0, y: C - R * y, z };
}

/** Visible-only polyline path for a series of lat/lon points. */
function linePath(points: [number, number][], yaw: number, pitch: number) {
    let d = "";
    let pen = false;
    for (const [lat, lon] of points) {
        const pr = project(lat, lon, yaw, pitch);
        if (pr.z > 0) {
            d += `${pen ? "L" : "M"}${pr.x.toFixed(1)} ${pr.y.toFixed(1)}`;
            pen = true;
        } else pen = false;
    }
    return d;
}

// Evenly distributed points on a sphere (Fibonacci lattice) for the dotted surface
const DOT_COUNT = 520;
const DOTS: [number, number][] = Array.from({ length: DOT_COUNT }, (_, i) => {
    const y = 1 - (i / (DOT_COUNT - 1)) * 2;
    const lon = (i * 137.508) % 360 - 180;
    return [Math.asin(y) / D2R, lon];
});

export function Globe() {
    const reduce = useReducedMotion();
    // start facing the first featured place
    const [yaw, setYaw] = useState(-PLACES[0].lon);
    const [pitch, setPitch] = useState(-PLACES[0].lat * 0.9);
    const [selected, setSelected] = useState<Place>(PLACES[0]);
    const drag = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null);
    const target = useRef<{ yaw: number; pitch: number } | null>(null);
    const hovering = useRef(false);

    // animation loop: ease toward a selected place, otherwise slow auto-spin
    useEffect(() => {
        let raf = 0;
        const tick = () => {
            if (target.current) {
                const tg = target.current;
                setYaw((y) => {
                    const diff = ((tg.yaw - y + 540) % 360) - 180;
                    if (Math.abs(diff) < 0.3) return tg.yaw;
                    return y + diff * 0.08;
                });
                setPitch((p) => {
                    const diff = tg.pitch - p;
                    if (Math.abs(diff) < 0.3) { target.current = null; return tg.pitch; }
                    return p + diff * 0.08;
                });
            } else if (!drag.current && !hovering.current && !reduce) {
                setYaw((y) => (y + 0.12) % 360);
            }
            raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [reduce]);

    const choose = (p: Place) => {
        setSelected(p);
        target.current = { yaw: -p.lon, pitch: Math.max(-40, Math.min(40, -p.lat * 0.9)) };
        if (reduce) {
            setYaw(-p.lon);
            setPitch(Math.max(-40, Math.min(40, -p.lat * 0.9)));
            target.current = null;
        }
    };

    const graticule = useMemo(() => {
        const lines: [number, number][][] = [];
        for (let lon = -180; lon < 180; lon += 20) lines.push(Array.from({ length: 46 }, (_, i) => [-90 + i * 4, lon] as [number, number]));
        for (let lat = -60; lat <= 60; lat += 20) lines.push(Array.from({ length: 91 }, (_, i) => [lat, -180 + i * 4] as [number, number]));
        return lines;
    }, []);

    const markers = PLACES.map((p) => ({ p, pr: project(p.lat, p.lon, yaw, pitch) }));
    const sel = markers.find((m) => m.p.id === selected.id)!;

    return (
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_1fr]">
            <div className="relative mx-auto w-full max-w-[460px]">
                <div className="pointer-events-none absolute inset-6 rounded-full bg-accent/20 blur-3xl" aria-hidden="true" />
                <svg
                    viewBox={`0 0 ${SIZE} ${SIZE}`}
                    className="relative w-full touch-none select-none cursor-grab active:cursor-grabbing"
                    role="img"
                    aria-label="Interactive globe. Drag to rotate; choose a country below to see a student question."
                    onPointerDown={(e) => {
                        (e.target as Element).setPointerCapture?.(e.pointerId);
                        drag.current = { x: e.clientX, y: e.clientY, yaw, pitch };
                        target.current = null;
                    }}
                    onPointerMove={(e) => {
                        if (!drag.current) return;
                        const d = drag.current;
                        setYaw(d.yaw + (e.clientX - d.x) * 0.4);
                        setPitch(Math.max(-60, Math.min(60, d.pitch + (e.clientY - d.y) * 0.3)));
                    }}
                    onPointerUp={() => { drag.current = null; }}
                    onPointerCancel={() => { drag.current = null; }}
                    onPointerEnter={() => { hovering.current = true; }}
                    onPointerLeave={() => { hovering.current = false; drag.current = null; }}
                >
                    <defs>
                        <radialGradient id="globe-fill" cx="0.38" cy="0.32" r="0.75">
                            <stop offset="0%" stopColor="var(--color-surface-3)" />
                            <stop offset="60%" stopColor="var(--color-surface)" />
                            <stop offset="100%" stopColor="var(--color-canvas)" />
                        </radialGradient>
                        <radialGradient id="globe-rim" cx="0.5" cy="0.5" r="0.5">
                            <stop offset="86%" stopColor="var(--color-accent)" stopOpacity="0" />
                            <stop offset="97%" stopColor="var(--color-accent)" stopOpacity="0.35" />
                            <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0" />
                        </radialGradient>
                        <radialGradient id="globe-shine" cx="0.33" cy="0.25" r="0.4">
                            <stop offset="0%" stopColor="#fff" stopOpacity="0.16" />
                            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
                        </radialGradient>
                    </defs>
                    <circle cx={C} cy={C} r={R + 14} fill="url(#globe-rim)" />
                    <circle cx={C} cy={C} r={R} fill="url(#globe-fill)" stroke="var(--color-line-strong)" />
                    {graticule.map((pts, i) => (
                        <path key={i} d={linePath(pts, yaw, pitch)} fill="none" stroke="var(--color-ink-soft)" strokeOpacity="0.14" strokeWidth="0.8" />
                    ))}
                    {DOTS.map(([lat, lon], i) => {
                        const pr = project(lat, lon, yaw, pitch);
                        return pr.z > 0 ? <circle key={i} cx={pr.x} cy={pr.y} r={0.6 + pr.z * 0.9} fill="var(--color-ink-soft)" opacity={0.12 + pr.z * 0.3} /> : null;
                    })}
                    {/* arcs from the selected place to the others = a connected world */}
                    {markers.filter((m) => m.p.id !== selected.id && m.pr.z > 0 && sel.pr.z > 0).map((m) => {
                        const mx = (m.pr.x + sel.pr.x) / 2, my = (m.pr.y + sel.pr.y) / 2;
                        const lift = Math.hypot(m.pr.x - sel.pr.x, m.pr.y - sel.pr.y) * 0.25;
                        const nx = mx + ((my - C) / R) * lift * 0.2, ny = my - lift;
                        return <path key={m.p.id} d={`M${sel.pr.x} ${sel.pr.y} Q${nx} ${ny} ${m.pr.x} ${m.pr.y}`} fill="none" stroke="var(--color-accent)" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="3 4" />;
                    })}
                    {markers.filter((m) => m.pr.z > 0).sort((a, b) => a.pr.z - b.pr.z).map(({ p, pr }) => {
                        const on = p.id === selected.id;
                        return (
                            <g key={p.id} transform={`translate(${pr.x} ${pr.y})`} onClick={() => choose(p)} className="cursor-pointer" opacity={0.45 + pr.z * 0.55}>
                                {on && <circle r="16" fill="var(--color-accent)" opacity="0.18" className="pulse-core" />}
                                <circle r={on ? 6.5 : 4.5} fill={on ? "var(--color-accent)" : "var(--color-accent-2)"} stroke="var(--color-canvas)" strokeWidth="2" />
                                <circle r="12" fill="transparent" />
                                {on && (
                                    <g transform="translate(12 -14)">
                                        <rect x="0" y="-12" width={p.city.length * 7 + 16} height="22" rx="11" fill="var(--color-surface)" stroke="var(--color-line-strong)" />
                                        <text x="8" y="3" fontSize="11" fontWeight="600" fill="var(--color-ink)">{p.city}</text>
                                    </g>
                                )}
                            </g>
                        );
                    })}
                    <circle cx={C} cy={C} r={R} fill="url(#globe-shine)" pointerEvents="none" />
                </svg>
                <p className="mt-2 text-center text-xs text-ink-soft">Drag to spin · tap a glowing point</p>
            </div>

            <div>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Choose a country">
                    {PLACES.map((p) => (
                        <button key={p.id} onClick={() => choose(p)} aria-pressed={p.id === selected.id}
                            className={`rounded-full border px-3 py-1 text-xs font-medium transition ${p.id === selected.id ? "border-accent/60 bg-accent/15 text-accent-ink" : "border-line-strong text-ink-soft hover:border-accent/40 hover:text-ink"}`}>
                            {p.country}
                        </button>
                    ))}
                </div>
                <div key={selected.id} className="card mt-5 p-6" style={{ animation: "rise 0.45s cubic-bezier(0.2,0.8,0.2,1) both" }} aria-live="polite">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">A student in {selected.city}, {selected.country} asks</p>
                    <p className="mt-3 text-xl font-semibold leading-snug">“{selected.question}”</p>
                    <div className="mt-5 flex gap-3 border-t border-line pt-5">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent-ink"><Icon name={selected.icon} className="h-5 w-5" /></span>
                        <div>
                            <p className="text-sm font-semibold">CareerForge answers with {selected.feature}</p>
                            <p className="mt-1 text-sm leading-relaxed text-ink-soft">{selected.answer}</p>
                            <Link href={selected.href} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent-ink hover:underline">See it in the app <Icon name="arrowRight" className="h-4 w-4" /></Link>
                        </div>
                    </div>
                </div>
                <p className="mt-3 text-[11px] text-ink-soft">Representative questions students commonly ask, not quotes from specific individuals.</p>
            </div>
        </div>
    );
}
