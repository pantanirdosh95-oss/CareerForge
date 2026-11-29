"use client";

import { useSyncExternalStore } from "react";

// A shared clock that ticks once a minute. Reading Date.now() directly during
// render is impure (it changes every call); subscribing to a store keeps renders
// consistent and lets "3m ago" labels and weekly stats refresh on their own.

let now = 0;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | ReturnType<typeof setTimeout> | null = null;

function subscribe(listener: () => void) {
    listeners.add(listener);
    if (!timer) {
        now = Date.now(); // refresh when the clock restarts after being idle
        const tick = () => {
            now = Date.now();
            listeners.forEach((l) => l());
        };
        // first tick at the next minute boundary, then every minute, so clocks flip on time
        timer = setTimeout(() => {
            tick();
            timer = setInterval(tick, 60_000);
        }, 60_000 - (Date.now() % 60_000) + 50);
    }
    return () => {
        listeners.delete(listener);
        if (listeners.size === 0 && timer) {
            clearTimeout(timer);
            clearInterval(timer);
            timer = null;
        }
    };
}

function getSnapshot() {
    if (now === 0) now = Date.now();
    return now;
}

export function useNow() {
    return useSyncExternalStore(subscribe, getSnapshot, () => 0);
}
