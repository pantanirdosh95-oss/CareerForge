"use client";

import { flushSync } from "react-dom";
import type { Theme } from "./types";

/** Whether a theme choice resolves to dark right now. */
export function resolvesDark(theme: Theme) {
    return theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
}

/**
 * Switch themes with a page-turn reveal, like flipping to the next résumé (View Transitions API).
 * Falls back to an instant switch when unsupported or reduced motion is preferred.
 */
export function switchTheme(theme: Theme, apply: () => void) {
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("reduce-motion");
    const run = () => {
        flushSync(apply);
        document.documentElement.classList.toggle("dark", resolvesDark(theme));
    };
    if (!doc.startViewTransition || reduce) return run();
    doc.startViewTransition(run);
}
