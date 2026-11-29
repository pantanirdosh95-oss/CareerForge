"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/AuthProvider";
import { Icon } from "./ui/Icon";
import { useToast } from "./ui/Toast";

const SYNC_LABEL = { idle: "Synced", saving: "Saving…", saved: "Saved to your account", error: "Couldn't save. Will retry" } as const;

/** Sidebar account area: who's signed in + sync status, or a prompt to create an account. */
export function AccountCard({ onNavigate }: { onNavigate?: () => void }) {
    const { user, status, sync, logout } = useAuth();
    const toast = useToast();
    const router = useRouter();

    if (status === "loading") return <div className="skeleton h-14 rounded-xl" />;

    if (!user) {
        return (
            <div className="rounded-xl border border-accent/25 bg-accent/5 p-3">
                <p className="text-xs font-semibold">Save your progress</p>
                <p className="mt-0.5 text-[11px] text-ink-soft">{status === "offline" ? "Server unreachable. Working locally for now." : "Create an account to keep your work on every device."}</p>
                <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                    <Link href="/register" onClick={onNavigate} className="btn btn-primary btn-sm">Sign up</Link>
                    <Link href="/login" onClick={onNavigate} className="btn btn-secondary btn-sm">Log in</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="flex items-center gap-3 rounded-xl px-2 py-2">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-accent to-accent-2 text-sm font-bold text-white" aria-hidden="true">
                {user.name.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{user.name}</p>
                <p className="flex items-center gap-1 truncate text-[11px] text-ink-soft">
                    <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${sync === "error" ? "bg-danger" : sync === "saving" ? "bg-warning" : "bg-success"}`} aria-hidden="true" />
                    {SYNC_LABEL[sync]}
                </p>
            </div>
            <button
                className="btn btn-ghost btn-icon"
                aria-label="Log out"
                title="Log out"
                onClick={async () => {
                    await logout();
                    onNavigate?.();
                    toast("Signed out. Your work is saved to your account.", "info");
                    router.push("/");
                }}
            >
                <Icon name="external" className="h-4 w-4" />
            </button>
        </div>
    );
}
