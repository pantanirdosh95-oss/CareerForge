"use client";

import Link from "next/link";

/**
 * CareerForge mark: an anvil (the forging table) with a blade of hot steel resting on it,
 * raw material being shaped. Flat, two colors: the anvil uses currentColor so it adapts
 * to light and dark themes; the steel is the brand gold.
 */
export function BrandMark({ className = "h-8 w-8", title }: { className?: string; title?: string }) {
    return (
        <svg viewBox="0 0 32 32" className={`shrink-0 ${className}`} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
            <path d="M10 9.6h13.2l4.3 1.65-4.3 1.65H10a1.65 1.65 0 0 1 0-3.3z" fill="var(--color-accent)" />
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
        <Link href={href} className={`flex items-center gap-2 text-[17px] font-semibold tracking-[-0.01em] ${className}`} aria-label="CareerForge home">
            <BrandMark className="h-7 w-7 text-ink" />
            <span>CareerForge</span>
        </Link>
    );
}
