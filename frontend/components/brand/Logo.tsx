"use client";

import Link from "next/link";
import { useId } from "react";

/**
 * CareerForge mark: on a deep-blue badge, a hammer strikes a glowing piece on an anvil,
 * forging it into an upward arrow: a career shaped under pressure into something unbreakable.
 *
 * Each instance gets its own gradient ids (useId). Sharing ids between copies made the
 * glowing arrow vanish whenever the first copy on the page was hidden (e.g. a closed menu).
 * Hovering the logo makes the hammer strike and the sparks fly (CSS: .forge-mark).
 */
export function BrandMark({ className = "h-9 w-9", title }: { className?: string; title?: string }) {
    const uid = useId().replace(/:/g, "");
    const bg = `cf-bg-${uid}`, steel = `cf-steel-${uid}`, heat = `cf-heat-${uid}`, rim = `cf-rim-${uid}`;
    return (
        <svg viewBox="0 0 48 48" className={`forge-mark shrink-0 ${className}`} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
            <defs>
                <linearGradient id={bg} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#2a4fd6" />
                    <stop offset="0.55" stopColor="#13235c" />
                    <stop offset="1" stopColor="#0b1020" />
                </linearGradient>
                <linearGradient id={rim} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#ffffff" stopOpacity="0.45" />
                    <stop offset="1" stopColor="#ffffff" stopOpacity="0.05" />
                </linearGradient>
                <linearGradient id={steel} x1="0" y1="1" x2="1" y2="0">
                    <stop offset="0" stopColor="#2dd4bf" />
                    <stop offset="0.55" stopColor="#5b9bff" />
                    <stop offset="1" stopColor="#e6f0ff" />
                </linearGradient>
                <radialGradient id={heat} cx="0.5" cy="0.5" r="0.5">
                    <stop offset="0" stopColor="#5b9bff" stopOpacity="0.7" />
                    <stop offset="1" stopColor="#5b9bff" stopOpacity="0" />
                </radialGradient>
            </defs>

            {/* badge */}
            <rect x="1" y="1" width="46" height="46" rx="12" fill={`url(#${bg})`} />
            <rect x="1.5" y="1.5" width="45" height="45" rx="11.5" fill="none" stroke={`url(#${rim})`} />

            {/* artwork scaled to fill the badge so it reads at small sizes */}
            <g transform="translate(24 25) scale(1.16) translate(-24 -25.5)">
            {/* heat glow at the strike point */}
            <circle className="forge-glow" cx="23" cy="22" r="13" fill={`url(#${heat})`} />

            {/* anvil */}
            <path d="M8 31.6c2.4-1 4.6-1.4 7-1.4h21.2v3.4h-5.6l-1.8 3.2h3.3v3.4H17.4v-3.4h3.2l-1.8-3.2h-3.7c-2.6 0-4.9-.7-7.1-2z" fill="#e8eefc" />
            <path d="M15 30.2h21.2" stroke="#5b9bff" strokeOpacity="0.6" strokeWidth="0.8" />

            {/* forged arrow: soft glow underlay + bright core */}
            <g strokeLinecap="round" strokeLinejoin="round" fill="none">
                <g stroke="#5b9bff" strokeOpacity="0.35" strokeWidth="6">
                    <path d="M16.5 27 26.5 17" /><path d="M20.5 17h6v6" />
                </g>
                <g stroke={`url(#${steel})`} strokeWidth="3">
                    <path d="M16.5 27 26.5 17" /><path d="M20.5 17h6v6" />
                </g>
            </g>

            {/* hammer */}
            <g className="forge-hammer">
                <line x1="32.5" y1="13.5" x2="40" y2="21" stroke="#e8eefc" strokeWidth="2.4" strokeLinecap="round" />
                <rect x="27.8" y="11.2" width="9.4" height="4.8" rx="1.1" transform="rotate(-45 32.5 13.6)" fill="#e8eefc" />
            </g>

            {/* sparks */}
            <g className="forge-sparks" stroke="#bfe3ff" strokeWidth="1.4" strokeLinecap="round">
                <path d="M23.6 12.4 22.2 10.2" />
                <path d="M26.8 11.8l.2-2.6" />
                <path d="M21.6 15.2l-2.6-.5" />
                <circle cx="20.4" cy="11.6" r="0.8" fill="#bfe3ff" stroke="none" />
            </g>
            </g>
        </svg>
    );
}

export function Logo({ className = "", href = "/" }: { className?: string; href?: string }) {
    return (
        <Link href={href} className={`group flex items-center gap-2.5 text-[17px] font-bold tracking-tight ${className}`} aria-label="CareerForge home">
            <span className="rounded-[12px] shadow-[0_6px_18px_-6px_rgb(79_141_255/0.6)]">
                <BrandMark className="block h-9 w-9" />
            </span>
            <span>
                Career<span className="bg-gradient-to-r from-[#4f8dff] to-[#2dd4bf] bg-clip-text text-transparent">Forge</span>
            </span>
        </Link>
    );
}
