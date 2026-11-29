"use client";

import { useSyncExternalStore } from "react";

// True when the OS asks for reduced motion OR the in-app setting is on.
function subscribe(cb: () => void) {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    mq.addEventListener("change", cb);
    const obs = new MutationObserver(cb);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => {
        mq.removeEventListener("change", cb);
        obs.disconnect();
    };
}

const get = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("reduce-motion");

export function useReducedMotion() {
    return useSyncExternalStore(subscribe, get, () => false);
}
