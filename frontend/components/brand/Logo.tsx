import Link from "next/link";

/**
 * CareerForge mark: a hammer striking a glowing piece on an anvil, forging it into
 * an upward arrow, a career shaped under pressure into something unbreakable.
 * Hovering the logo makes the hammer strike and the sparks fly (CSS: .forge-mark).
 */
export function BrandMark({ className = "h-9 w-9", title }: { className?: string; title?: string }) {
    return (
        <svg viewBox="0 0 48 48" className={`forge-mark ${className}`} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
            <defs>
                <linearGradient id="cf-ingot" x1="0" y1="1" x2="1" y2="0">
                    <stop offset="0%" stopColor="#ff7a1a" />
                    <stop offset="55%" stopColor="#ffb637" />
                    <stop offset="100%" stopColor="#ffe27a" />
                </linearGradient>
                <radialGradient id="cf-heat" cx="0.55" cy="0.42" r="0.5">
                    <stop offset="0%" stopColor="#ffb637" stopOpacity="0.55" />
                    <stop offset="100%" stopColor="#ffb637" stopOpacity="0" />
                </radialGradient>
            </defs>
            {/* heat glow behind the work piece */}
            <circle cx="24" cy="21" r="17" fill="url(#cf-heat)" className="forge-glow" />
            {/* anvil */}
            <path
                d="M3.5 30.2c3-1.3 5.6-1.7 8.6-1.7H38.5v4.3h-7.2l-2.2 4H33v4.2H15v-4.2h3.9l-2.2-4h-4.6c-3 0-5.6-.9-8.6-2.6z"
                fill="currentColor"
            />
            <path d="M12 28.5h26.5" stroke="#ffb637" strokeOpacity="0.5" strokeWidth="0.8" />
            {/* forged piece: an upward arrow */}
            <g className="forge-ingot" strokeLinecap="round" strokeLinejoin="round" fill="none" stroke="url(#cf-ingot)" strokeWidth="3.4">
                <path d="M14.5 25.5 26 14" />
                <path d="M19 14h7v7" />
            </g>
            {/* hammer */}
            <g className="forge-hammer">
                <line x1="33" y1="11" x2="42.5" y2="20.5" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
                <rect x="27.5" y="8.2" width="11" height="5.6" rx="1.2" transform="rotate(-45 33 11)" fill="currentColor" />
            </g>
            {/* sparks */}
            <g className="forge-sparks" stroke="#ffd257" strokeWidth="1.6" strokeLinecap="round">
                <path d="M23.2 10.2 21.4 7.6" />
                <path d="M26.6 9.4l.3-3" />
                <path d="M21.4 13.3l-3-.6" />
                <circle cx="19.6" cy="9.6" r="0.9" fill="#ffd257" stroke="none" />
            </g>
        </svg>
    );
}

export function Logo({ className = "", href = "/" }: { className?: string; href?: string }) {
    return (
        <Link href={href} className={`group flex items-center gap-2 text-[17px] font-bold tracking-tight ${className}`} aria-label="CareerForge home">
            <BrandMark className="h-9 w-9 text-ink drop-shadow-[0_4px_12px_rgb(255_166_43/0.35)]" />
            <span>
                Career<span className="bg-gradient-to-r from-[#ffb637] to-[#ff7a1a] bg-clip-text text-transparent">Forge</span>
            </span>
        </Link>
    );
}
