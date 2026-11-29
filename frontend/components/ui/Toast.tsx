"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { SAVE_FAILED_EVENT } from "@/lib/store/StoreProvider";
import { Icon } from "./Icon";

type ToastKind = "success" | "error" | "info";
type Toast = { id: number; kind: ToastKind; message: string };

const ToastContext = createContext<((message: string, kind?: ToastKind) => void) | null>(null);

const STYLES: Record<ToastKind, { bg: string; icon: "check" | "alert" | "info" }> = {
    success: { bg: "bg-emerald-soft", icon: "check" },
    error: { bg: "bg-rose-soft", icon: "alert" },
    info: { bg: "bg-sky-soft", icon: "info" },
};

let nextId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);

    const show = useCallback(
        (message: string, kind: ToastKind = "success") => {
            const id = nextId++;
            setToasts((t) => [...t.slice(-3), { id, kind, message }]);
            setTimeout(() => dismiss(id), kind === "error" ? 7000 : 3500);
        },
        [dismiss]
    );

    useEffect(() => {
        const onFail = () => show("Couldn't save to this browser's storage. Free up space or leave private mode.", "error");
        window.addEventListener(SAVE_FAILED_EVENT, onFail);
        return () => window.removeEventListener(SAVE_FAILED_EVENT, onFail);
    }, [show]);

    return (
        <ToastContext.Provider value={show}>
            {children}
            {/* aria-live announces toasts to screen readers */}
            <div aria-live="polite" className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[min(92vw,380px)] flex-col gap-2">
                {toasts.map((t) => (
                    <div
                        key={t.id}
                        role={t.kind === "error" ? "alert" : "status"}
                        className="glass pointer-events-auto flex animate-pop items-start gap-3 rounded-xl px-4 py-3 shadow-[var(--shadow-lift)]"
                    >
                        <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${STYLES[t.kind].bg}`}><Icon name={STYLES[t.kind].icon} className="h-3.5 w-3.5" /></span>
                        <p className="flex-1 text-sm font-medium">{t.message}</p>
                        <button onClick={() => dismiss(t.id)} className="rounded-full p-0.5 hover:bg-surface-3" aria-label="Dismiss notification">
                            <Icon name="x" className="h-4 w-4" />
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

export function useToast() {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
    return ctx;
}
