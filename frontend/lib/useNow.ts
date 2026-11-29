"use client";

import { useSyncExternalStore } from "react";

// A shared clock that ticks once a minute. Reading Date.now() directly during
// render is impure (it changes every call); subscribing to a store keeps renders
// consistent and lets "3m ago" labels and weekly stats refresh on their own.

let now = 0;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;

function subscribe(listener: () => void) {
    listeners.add(listener);
    if (!timer) {
        timer = setInterval(() => {
            now = Date.now();
            listeners.forEach((l) => l());
        }, 60_000);
    }
    return () => {
        listeners.delete(listener);
        if (listeners.size === 0 && timer) {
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
