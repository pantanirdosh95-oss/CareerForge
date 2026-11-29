"use client";

/**
 * Motion helpers for the landing page.
 * - Scroll reveals are pure CSS scroll-driven animations ([data-reveal], see globals.css):
 *   tied to scroll position and run off the main thread, so they can never lag behind.
 * - Intro animations play once on page load (time-based), for the hero only.
 */

/**
 * Heading text. `intro` makes words rise in one by one on page load;
 * otherwise the phrase reveals with the scroll.
 */
export function RevealWords({ text, className = "", delay = 0, intro = false }: { text: string; className?: string; delay?: number; intro?: boolean }) {
    if (!intro) return <span data-reveal className={`inline-block ${className}`}>{text}</span>;
    const words = text.split(" ");
    const gradient = className.includes("text-gradient");
    return (
        <span className={gradient ? className.replace("text-gradient", "") : className} aria-label={text}>
            {words.map((w, i) => (
                <span key={i} aria-hidden="true">
                    <span className={`w-intro ${gradient ? "text-gradient" : ""}`} style={{ ["--i" as string]: i + delay }}>{w}</span>
                    {i < words.length - 1 ? " " : ""}
                </span>
            ))}
        </span>
    );
}

/** Floating motes of light drifting up through the page background (compositor-only animation). */
export function LightMotes() {
    return (
        <div className="motes pointer-events-none fixed inset-0 -z-[1] overflow-hidden" aria-hidden="true">
            {Array.from({ length: 14 }, (_, i) => (
                <span
                    key={i}
                    className="mote"
                    style={{
                        left: `${(i * 37) % 100}%`,
                        animationDelay: `${(i * 1.7) % 18}s`,
                        animationDuration: `${16 + (i % 7) * 3}s`,
                        ["--size" as string]: `${2 + (i % 4)}px`,
                        ["--sway" as string]: `${((i % 5) - 2) * 18}px`,
                    }}
                />
            ))}
        </div>
    );
}
