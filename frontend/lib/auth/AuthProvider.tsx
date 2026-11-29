"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { ApiError, api, type User } from "../api";
import { useDispatch, useStore } from "../store/StoreProvider";
import { normalizeData } from "../store/storage";
import type { AppData } from "../types";

type Status = "loading" | "signed-out" | "signed-in" | "offline";
type SyncState = "idle" | "saving" | "saved" | "error";

type AuthContextValue = {
    user: User | null;
    status: Status;
    sync: SyncState;
    login: (email: string, password: string) => Promise<void>;
    register: (name: string, email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const SAVE_DELAY_MS = 1200;

/** True if the local workspace contains anything worth keeping. */
function hasContent(d: AppData) {
    return !!d.profile || d.applications.length > 0 || d.resumes.length > 0 || d.skills.length > 0 || d.sessions.length > 0 || d.projects.length > 0;
}

/**
 * Accounts + workspace sync.
 * Signed in: the server copy is the source of truth. It is loaded on sign-in, and every
 * change is saved (debounced) with a version number so two devices can't silently
 * overwrite each other. On conflict, the newer server copy is loaded.
 * Signed out: the app still works locally in this browser (guest mode).
 */
export function AuthProvider({ children }: { children: ReactNode }) {
    const { data, ready } = useStore();
    const dispatch = useDispatch();
    const [user, setUser] = useState<User | null>(null);
    const [status, setStatus] = useState<Status>("loading");
    const [sync, setSync] = useState<SyncState>("idle");
    const version = useRef(0);
    const lastSynced = useRef<AppData | null>(null);
    const pulled = useRef(false);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const signedOut = useCallback(() => {
        setUser(null);
        setStatus("signed-out");
        pulled.current = false;
        version.current = 0;
    }, []);

    const refresh = useCallback(async () => {
        try {
            const { user: u } = await api.session();
            if (u) { setUser(u); setStatus("signed-in"); } else signedOut();
        } catch (e) {
            if (e instanceof ApiError && e.status === 0) setStatus("offline");
            else signedOut();
        }
    }, [signedOut]);

    // who am I?
    useEffect(() => {
        let cancelled = false;
        api.session().then(
            ({ user: u }) => { if (!cancelled) { if (u) { setUser(u); setStatus("signed-in"); } else signedOut(); } },
            (e) => { if (!cancelled) { if (e instanceof ApiError && e.status === 0) setStatus("offline"); else signedOut(); } }
        );
        return () => { cancelled = true; };
    }, [signedOut]);

    // pull the server workspace once per sign-in (after local data has loaded)
    useEffect(() => {
        if (status !== "signed-in" || !ready || pulled.current) return;
        pulled.current = true;
        let cancelled = false;
        (async () => {
            try {
                const remote = await api.getData();
                if (cancelled) return;
                const parsed = remote.data ? normalizeData(remote.data) : null;
                if (parsed) {
                    version.current = remote.version;
                    lastSynced.current = parsed;
                    dispatch({ type: "data/import", data: parsed });
                } else if (hasContent(data)) {
                    // first sign-in on this account: keep what they built as a guest
                    const saved = await api.putData(data, 0);
                    version.current = saved.version;
                    lastSynced.current = data;
                }
                setSync("saved");
            } catch {
                setSync("error");
            }
        })();
        return () => { cancelled = true; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [status, ready]);

    // push changes (debounced)
    useEffect(() => {
        if (status !== "signed-in" || !pulled.current || data === lastSynced.current) return;
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(async () => {
            setSync("saving");
            try {
                const saved = await api.putData(data, version.current);
                version.current = saved.version;
                lastSynced.current = data;
                setSync("saved");
            } catch (e) {
                if (e instanceof ApiError && e.status === 409) {
                    // another device saved first: load the newer copy
                    const body = e.body as { data: unknown; version: number };
                    const parsed = normalizeData(body.data);
                    if (parsed) {
                        version.current = body.version;
                        lastSynced.current = parsed;
                        dispatch({ type: "data/import", data: parsed });
                    }
                    setSync("saved");
                } else if (e instanceof ApiError && e.status === 401) {
                    signedOut();
                } else {
                    setSync("error");
                }
            }
        }, SAVE_DELAY_MS);
        return () => { if (timer.current) clearTimeout(timer.current); };
    }, [data, status, dispatch, signedOut]);

    const login = useCallback(async (email: string, password: string) => {
        const u = await api.login(email, password);
        pulled.current = false;
        setUser(u);
        setStatus("signed-in");
    }, []);

    const register = useCallback(async (name: string, email: string, password: string) => {
        const u = await api.register(name, email, password);
        pulled.current = false;
        setUser(u);
        setStatus("signed-in");
    }, []);

    const logout = useCallback(async () => {
        if (timer.current) clearTimeout(timer.current);
        // save any pending change first
        if (status === "signed-in" && pulled.current && data !== lastSynced.current) {
            try { await api.putData(data, version.current); } catch { /* best effort */ }
        }
        await api.logout().catch(() => undefined);
        signedOut();
        // privacy on shared computers: clear this browser's copy once it's safely in the account
        dispatch({ type: "data/reset" });
        lastSynced.current = null;
    }, [status, data, dispatch, signedOut]);

    return <AuthContext.Provider value={{ user, status, sync, login, register, logout, refresh }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
    return ctx;
}
