"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from "react";
import type { AppData } from "../types";
import { createInitialData, reducer, type Action, type MetaAction } from "./reducer";
import { loadData, saveData } from "./storage";

type StoreState = { data: AppData; ready: boolean };

export const SAVE_FAILED_EVENT = "careerforge:save-failed";

function newId() {
    return typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function storeReducer(state: StoreState, action: MetaAction): StoreState {
    if (action.type === "data/hydrate") return { data: action.data, ready: true };
    return { ...state, data: reducer(state.data, action) };
}

// State and dispatch live in separate contexts so components that only
// dispatch (buttons, forms) don't re-render when data changes.
const StateContext = createContext<StoreState | null>(null);
const DispatchContext = createContext<((action: Action) => void) | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
    const [state, rawDispatch] = useReducer(storeReducer, { data: createInitialData(), ready: false });

    // localStorage only exists in the browser, so load after the first render.
    useEffect(() => {
        rawDispatch({ type: "data/hydrate", data: loadData(), meta: { now: Date.now(), id: newId() } });
    }, []);

    // Persist every change once loaded.
    useEffect(() => {
        if (state.ready && !saveData(state.data)) {
            // Let the toast system tell the user (storage full / blocked).
            window.dispatchEvent(new CustomEvent(SAVE_FAILED_EVENT));
        }
    }, [state]);

    // Apply the theme. "system" follows the OS and reacts when it changes.
    const theme = state.data.settings.theme;
    useEffect(() => {
        const mq = window.matchMedia("(prefers-color-scheme: dark)");
        const apply = () =>
            document.documentElement.classList.toggle("dark", theme === "dark" || (theme === "system" && mq.matches));
        apply();
        mq.addEventListener("change", apply);
        return () => mq.removeEventListener("change", apply);
    }, [theme]);

    // Holographic HUD layer (styled only in dark mode, see globals.css)
    useEffect(() => {
        document.documentElement.classList.toggle("hud", state.data.settings.hud);
    }, [state.data.settings.hud]);

    // Respect the in-app reduced-motion setting (the OS setting is handled in CSS).
    useEffect(() => {
        document.documentElement.classList.toggle("reduce-motion", state.data.settings.reduceMotion);
    }, [state.data.settings.reduceMotion]);

    const dispatch = useCallback((action: Action) => {
        rawDispatch({ ...action, meta: { now: Date.now(), id: newId() } } as MetaAction);
    }, []);

    return (
        <DispatchContext.Provider value={dispatch}>
            <StateContext.Provider value={state}>
                {children}
            </StateContext.Provider>
        </DispatchContext.Provider>
    );
}

export function useStore() {
    const ctx = useContext(StateContext);
    if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
    return ctx;
}

export function useDispatch() {
    const ctx = useContext(DispatchContext);
    if (!ctx) throw new Error("useDispatch must be used inside <StoreProvider>");
    return ctx;
}

/** Convenience: derive a value from the store, memoized on the data object. */
export function useDerived<T>(fn: (data: AppData) => T): T {
    const { data } = useStore();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    return useMemo(() => fn(data), [data]);
}
