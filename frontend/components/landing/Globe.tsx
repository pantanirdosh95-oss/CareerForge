"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import landDots from "@/lib/content/landDots.json";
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
    { id: "ke", country: "Kenya", city: "Nairobi", lat: -1.29, lon: 36.82, question: "Constant rejections are wearing me down.", answer: "See where applications stall to spot patterns, and take a moment with a short reflection when it's hard.", feature: "Reflections", href: "/reflections", icon: "feather" },
    { id: "mx", country: "Mexico", city: "Mexico City", lat: 19.43, lon: -99.13, question: "Can applicant tracking systems even read my resume?", answer: "Eleven format checks catch common problems, from missing sections to paragraphs that should be bullets.", feature: "Format checks", href: "/resumes", icon: "search" },
    { id: "au", country: "Australia", city: "Sydney", lat: -33.87, lon: 151.21, question: "How do I balance job hunting with exams?", answer: "Weekly goals you set yourself, sized for your schedule. Steady progress without the burnout.", feature: "Weekly goals", href: "/dashboard", icon: "calendar" },
    { id: "us", country: "United States", city: "New York", lat: 40.71, lon: -74.0, question: "What should I build with limited experience?", answer: "Get project ideas matched to the exact skills your target role is missing, so every project moves you forward.", feature: "Project ideas", href: "/skills", icon: "lightbulb" },
];

const D2R = Math.PI / 180;
const LAND = landDots as [number, number][];

type Rot = { yaw: number; pitch: number };

/** Orthographic projection with yaw (lon) and pitch. Returns unit-sphere x/y and depth z (>0 = facing us). */
function project(lat: number, lon: number, r: Rot) {
    const l = (lon + r.yaw) * D2R, p = lat * D2R, t = r.pitch * D2R;
    const x = Math.cos(p) * Math.sin(l);
    const y0 = Math.sin(p);
    const z0 = Math.cos(p) * Math.cos(l);
    return { x, y: y0 * Math.cos(t) - z0 * Math.sin(t), z: y0 * Math.sin(t) + z0 * Math.cos(t) };
}

/** Great-circle interpolation between two lat/lon points (for flight-path arcs). */
function slerp(a: [number, number], b: [number, number], t: number): [number, number] {
    const toV = ([la, lo]: [number, number]) => [Math.cos(la * D2R) * Math.cos(lo * D2R), Math.cos(la * D2R) * Math.sin(lo * D2R), Math.sin(la * D2R)];
    const va = toV(a), vb = toV(b);
    const dot = Math.min(1, Math.max(-1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]));
    const w = Math.acos(dot);
    if (w < 1e-6) return a;
    const sa = Math.sin((1 - t) * w) / Math.sin(w), sb = Math.sin(t * w) / Math.sin(w);
    const v = [va[0] * sa + vb[0] * sb, va[1] * sa + vb[1] * sb, va[2] * sa + vb[2] * sb];
    return [Math.asin(v[2]) / D2R, Math.atan2(v[1], v[0]) / D2R];
}

function cssVar(name: string, fallback: string) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

export function Globe() {
    const reduce = useReducedMotion();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [selected, setSelected] = useState<Place>(PLACES[0]);
    const selectedRef = useRef<Place>(PLACES[0]);
    const rot = useRef<Rot>({ yaw: -PLACES[0].lon, pitch: PLACES[0].lat * 0.8 });
    const target = useRef<Rot | null>(null);
    const drag = useRef<{ x: number; y: number; rot: Rot; moved: boolean } | null>(null);
    const hovering = useRef(false);
    const reduceRef = useRef(reduce);
    useEffect(() => { reduceRef.current = reduce; }, [reduce]);

    const choose = (p: Place) => {
        setSelected(p);
        selectedRef.current = p;
        const t = { yaw: -p.lon, pitch: Math.max(-45, Math.min(45, p.lat * 0.85)) }; // positive pitch brings northern latitudes to the center
        if (reduceRef.current) rot.current = t;
        else target.current = t;
    };

    // Render loop on canvas: draws directly each frame, no React re-renders.
    useEffect(() => {
        const canvas = canvasRef.current!;
        const ctx = canvas.getContext("2d")!;
        let raf = 0;
        let w = 0, dpr = 1;
        const resize = () => {
            dpr = Math.min(2, window.devicePixelRatio || 1);
            w = canvas.clientWidth;
            canvas.width = w * dpr;
            canvas.height = w * dpr;
        };
        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(canvas);
        const t0 = performance.now();

        let onScreen = true;
        const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; });
        io.observe(canvas);
        const draw = (now: number) => {
            if (!onScreen || document.hidden) { raf = requestAnimationFrame(draw); return; }
            const time = (now - t0) / 1000;
            if (target.current) {
                const tg = target.current, r = rot.current;
                const dy = ((tg.yaw - r.yaw + 540) % 360) - 180;
                r.yaw += dy * 0.08;
                r.pitch += (tg.pitch - r.pitch) * 0.08;
                if (Math.abs(dy) < 0.2 && Math.abs(tg.pitch - r.pitch) < 0.2) target.current = null;
            } else if (!drag.current && !hovering.current && !reduceRef.current) {
                rot.current.yaw = (rot.current.yaw + 0.1) % 360;
            }

            const accent = cssVar("--accent", "#4f8dff");
            const accent2 = cssVar("--accent-2", "#2dd4bf");
            const dark = document.documentElement.classList.contains("dark");
            const S = w * dpr, C = S / 2, R = S * 0.42;
            ctx.clearRect(0, 0, S, S);

            // atmosphere halo
            const halo = ctx.createRadialGradient(C, C, R * 0.92, C, C, R * 1.2);
            halo.addColorStop(0, accent + "55");
            halo.addColorStop(1, accent + "00");
            ctx.fillStyle = halo;
            ctx.beginPath(); ctx.arc(C, C, R * 1.2, 0, Math.PI * 2); ctx.fill();

            // lit sphere body
            const body = ctx.createRadialGradient(C - R * 0.35, C - R * 0.4, R * 0.1, C, C, R);
            body.addColorStop(0, dark ? "#1d2a47" : "#ffffff");
            body.addColorStop(0.7, dark ? "#101a30" : "#e9eef8");
            body.addColorStop(1, dark ? "#0a1122" : "#d5deec");
            ctx.fillStyle = body;
            ctx.beginPath(); ctx.arc(C, C, R, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = accent + "66"; ctx.lineWidth = dpr; ctx.stroke();

            const r = rot.current;
            const P = (lat: number, lon: number) => {
                const p = project(lat, lon, r);
                return { x: C + R * p.x, y: C - R * p.y, z: p.z };
            };

            // graticule
            ctx.strokeStyle = dark ? "rgba(148,163,184,0.09)" : "rgba(15,23,42,0.07)";
            ctx.lineWidth = 0.8 * dpr;
            const line = (pts: [number, number][]) => {
                ctx.beginPath();
                let pen = false;
                for (const [la, lo] of pts) {
                    const p = P(la, lo);
                    if (p.z > 0) { if (pen) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); pen = true; } else pen = false;
                }
                ctx.stroke();
            };
            for (let lo = -180; lo < 180; lo += 30) line(Array.from({ length: 61 }, (_, i) => [-90 + i * 3, lo] as [number, number]));
            for (let la = -60; la <= 60; la += 30) line(Array.from({ length: 121 }, (_, i) => [la, -180 + i * 3] as [number, number]));

            // continents as dots, brighter and larger toward the viewer
            for (let i = 0; i < LAND.length; i++) {
                const [la, lo] = LAND[i];
                const p = P(la, lo);
                if (p.z <= 0.02) continue;
                ctx.globalAlpha = 0.25 + p.z * 0.7;
                ctx.fillStyle = p.z > 0.5 ? accent : dark ? "#7c8db0" : "#64748b";
                const size = (0.9 + p.z * 1.2) * dpr;
                ctx.fillRect(p.x - size / 2, p.y - size / 2, size, size);
            }
            ctx.globalAlpha = 1;

            // arcs from the selected city, with a traveling pulse
            const sel = selectedRef.current;
            PLACES.forEach((pl, idx) => {
                if (pl.id === sel.id) return;
                ctx.beginPath();
                let pen = false;
                const N = 48;
                let head: { x: number; y: number } | null = null;
                const phase = (time * 0.35 + idx * 0.13) % 1;
                for (let k = 0; k <= N; k++) {
                    const tt = k / N;
                    const [la, lo] = slerp([sel.lat, sel.lon], [pl.lat, pl.lon], tt);
                    const lift = 1 + Math.sin(tt * Math.PI) * 0.18;
                    const pr = project(la, lo, r);
                    const x = C + R * lift * pr.x, y = C - R * lift * pr.y;
                    const visible = pr.z > 0.04; // only the part of each arc on the visible hemisphere
                    if (visible) { if (pen) ctx.lineTo(x, y); else ctx.moveTo(x, y); pen = true; } else pen = false;
                    if (visible && Math.abs(tt - phase) < 1 / N) head = { x, y };
                }
                ctx.strokeStyle = accent2 + "80";
                ctx.lineWidth = 1.2 * dpr;
                ctx.stroke();
                if (head && !reduceRef.current) {
                    const h = head as { x: number; y: number };
                    ctx.fillStyle = accent2;
                    ctx.shadowColor = accent2; ctx.shadowBlur = 10 * dpr;
                    ctx.beginPath(); ctx.arc(h.x, h.y, 2.2 * dpr, 0, Math.PI * 2); ctx.fill();
                    ctx.shadowBlur = 0;
                }
            });

            // city markers
            for (const pl of PLACES) {
                const p = P(pl.lat, pl.lon);
                if (p.z <= 0) continue;
                const on = pl.id === sel.id;
                if (on) {
                    const pulse = reduceRef.current ? 0.5 : (time * 0.8) % 1;
                    ctx.strokeStyle = accent; ctx.lineWidth = 2 * dpr;
                    ctx.globalAlpha = (1 - pulse) * 0.8;
                    ctx.beginPath(); ctx.arc(p.x, p.y, (6 + pulse * 18) * dpr, 0, Math.PI * 2); ctx.stroke();
                }
                ctx.globalAlpha = 0.45 + p.z * 0.55;
                ctx.fillStyle = on ? accent : accent2;
                ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 12 * dpr;
                ctx.beginPath(); ctx.arc(p.x, p.y, (on ? 5.5 : 3.8) * dpr, 0, Math.PI * 2); ctx.fill();
                ctx.shadowBlur = 0;
                ctx.lineWidth = 2 * dpr; ctx.strokeStyle = dark ? "#0b1020" : "#ffffff"; ctx.stroke();
                ctx.globalAlpha = 1;
                if (on) {
                    ctx.font = "600 " + 12 * dpr + "px " + getComputedStyle(document.body).fontFamily;
                    const tw = ctx.measureText(pl.city).width;
                    const bx = p.x + 12 * dpr, by = p.y - 26 * dpr, bw = tw + 18 * dpr, bh = 22 * dpr;
                    ctx.fillStyle = dark ? "rgba(17,24,39,0.92)" : "rgba(255,255,255,0.95)";
                    ctx.strokeStyle = accent + "88"; ctx.lineWidth = dpr;
                    ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 11 * dpr); ctx.fill(); ctx.stroke();
                    ctx.fillStyle = dark ? "#f8fafc" : "#0f172a";
                    ctx.fillText(pl.city, bx + 9 * dpr, by + 15 * dpr);
                }
            }

            // specular shine
            const shine = ctx.createRadialGradient(C - R * 0.4, C - R * 0.45, 0, C - R * 0.4, C - R * 0.45, R * 0.8);
            shine.addColorStop(0, dark ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.5)");
            shine.addColorStop(1, "rgba(255,255,255,0)");
            ctx.fillStyle = shine;
            ctx.beginPath(); ctx.arc(C, C, R, 0, Math.PI * 2); ctx.fill();

            raf = requestAnimationFrame(draw);
        };
        raf = requestAnimationFrame(draw);
        return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
    }, []);

    // pointer: find the city marker under the cursor
    const hit = (e: React.PointerEvent<HTMLCanvasElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const S = rect.width, C = S / 2, R = S * 0.42;
        const mx = e.clientX - rect.left, my = e.clientY - rect.top;
        let best: Place | null = null, bd = 18;
        for (const pl of PLACES) {
            const p = project(pl.lat, pl.lon, rot.current);
            if (p.z <= 0) continue;
            const d = Math.hypot(C + R * p.x - mx, C - R * p.y - my);
            if (d < bd) { bd = d; best = pl; }
        }
        return best;
    };

    return (
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_1fr]">
            <div className="relative mx-auto w-full max-w-[480px]">
                <canvas
                    ref={canvasRef}
                    className="aspect-square w-full touch-none select-none cursor-grab active:cursor-grabbing"
                    role="img"
                    aria-label="Interactive globe showing where students' questions come from. Drag to rotate; choose a country to read its question."
                    onPointerDown={(e) => {
                        e.currentTarget.setPointerCapture(e.pointerId);
                        drag.current = { x: e.clientX, y: e.clientY, rot: { ...rot.current }, moved: false };
                        target.current = null;
                    }}
                    onPointerMove={(e) => {
                        const d = drag.current;
                        if (d) {
                            if (Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) > 3) d.moved = true;
                            rot.current = { yaw: d.rot.yaw + (e.clientX - d.x) * 0.35, pitch: Math.max(-60, Math.min(60, d.rot.pitch + (e.clientY - d.y) * 0.25)) };
                        } else {
                            e.currentTarget.style.cursor = hit(e) ? "pointer" : "grab";
                        }
                    }}
                    onPointerUp={(e) => {
                        const d = drag.current;
                        drag.current = null;
                        if (d && !d.moved) { const p = hit(e); if (p) choose(p); }
                    }}
                    onPointerCancel={() => { drag.current = null; }}
                    onPointerEnter={() => { hovering.current = true; }}
                    onPointerLeave={() => { hovering.current = false; drag.current = null; }}
                />
                <p className="mt-2 text-center text-xs text-ink-soft">Drag to spin · tap a glowing city</p>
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
