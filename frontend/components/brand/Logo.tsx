"use client";

import Link from "next/link";
import { useId } from "react";

/**
 * CareerForge mark: a modern anvil (the forging table) with a glowing steel blade
 * resting on it, raw material being shaped into a sword. Flat and geometric; the anvil
 * uses currentColor so it adapts to light and dark themes.
 * Each instance gets its own gradient ids (useId) so copies never break each other.
 * Hover: the steel heats up (CSS: .forge-mark).
 */
export function BrandMark({ className = "h-8 w-8", title }: { className?: string; title?: string }) {
    const uid = useId().replace(/:/g, "");
    const steel = `cf-steel-${uid}`, heat = `cf-heat-${uid}`;
    return (
        <svg viewBox="0 0 32 32" className={`forge-mark shrink-0 ${className}`} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
            <defs>
                <linearGradient id={steel} x1="9" y1="0" x2="27" y2="0" gradientUnits="userSpaceOnUse">
                    <stop offset="0" stopColor="#ff5e7e" />
                    <stop offset="0.6" stopColor="#ffa04d" />
                    <stop offset="1" stopColor="#fff1c7" />
                </linearGradient>
                <radialGradient id={heat} cx="0.5" cy="0.5" r="0.5">
                    <stop offset="0" stopColor="#ffa04d" stopOpacity="0.55" />
                    <stop offset="1" stopColor="#ffa04d" stopOpacity="0" />
                </radialGradient>
            </defs>
            {/* heat glow above the anvil face */}
            <ellipse className="forge-heat" cx="18" cy="11.5" rx="11" ry="5" fill={`url(#${heat})`} />
            {/* steel blade being forged */}
            <path className="forge-steel" d="M10 9.6h13.2l4.3 1.65-4.3 1.65H10a1.65 1.65 0 0 1 0-3.3z" fill={`url(#${steel})`} />
            {/* anvil: horn + face, waist, base */}
            <g fill="currentColor">
                <path d="M8 14h19.5a1.5 1.5 0 0 1 1.5 1.5v1.5a1.5 1.5 0 0 1-1.5 1.5H8c-2.6 0-4.8-1.1-6-2.25C3.2 14.9 5.4 14 8 14z" />
                <path d="M12 18.5h12l-2.6 4.5h-6.8z" opacity="0.85" />
                <rect x="9.5" y="23" width="17" height="4.5" rx="1.6" />
            </g>
        </svg>
    );
}

export function Logo({ className = "", href = "/" }: { className?: string; href?: string }) {
    return (
        <Link href={href} className={`group flex items-center gap-2 text-[17px] font-bold tracking-[-0.02em] ${className}`} aria-label="CareerForge home">
            <BrandMark className="h-8 w-8 text-ink" />
            <span>CareerForge</span>
        </Link>
    );
}
