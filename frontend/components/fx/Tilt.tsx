"use client";

import { useRef, type ReactNode } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";

/**
 * 3D tilt that follows the pointer, with a soft moving glare.
 * Writes CSS directly (no re-renders). Disabled for touch and reduced motion.
 */
export function Tilt({ children, className = "", max = 8, glare = true, perspective = 1000 }: { children: ReactNode; className?: string; max?: number; glare?: boolean; perspective?: number }) {
    const ref = useRef<HTMLDivElement>(null);
    const reduce = useReducedMotion();

    const move = (e: React.PointerEvent) => {
        if (reduce || e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        ref.current.style.transform = `perspective(${perspective}px) rotateX(${(0.5 - y) * max}deg) rotateY(${(x - 0.5) * max}deg)`;
        ref.current.style.setProperty("--gx", `${x * 100}%`);
        ref.current.style.setProperty("--gy", `${y * 100}%`);
    };
    const leave = () => {
        if (ref.current) ref.current.style.transform = `perspective(${perspective}px) rotateX(0deg) rotateY(0deg)`;
    };

    return (
        <div ref={ref} onPointerMove={move} onPointerLeave={leave} className={`tilt relative ${className}`}>
            {children}
            {glare && !reduce && <span className="tilt-glare" aria-hidden="true" />}
        </div>
    );
}
