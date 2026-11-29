"use client";

import { useRef } from "react";
import { switchTheme } from "@/lib/themeTransition";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useDispatch, useStore } from "@/lib/store/StoreProvider";
import { fileStore, normalizeData } from "@/lib/store/storage";
import { useToast } from "../ui/Toast";
import { PageHeader, useConfirm } from "../ui/Bits";
import { Icon } from "../ui/Icon";
import { ConfirmDialog } from "../ui/Modal";

function Toggle({ label, description, checked, onChange }: { label: string; description: string; checked: boolean; onChange: (v: boolean) => void }) {
    return (
        <label className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-line bg-surface p-4">
            <span>
                <span className="block font-semibold">{label}</span>
                <span className="block text-sm text-ink-soft">{description}</span>
            </span>
            <span className="relative mt-1 inline-flex shrink-0">
                <input type="checkbox" role="switch" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
                <span className="h-7 w-12 rounded-full border border-line bg-surface-3 transition peer-checked:bg-accent peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-sunset-ink" />
                <span className="absolute left-1 top-1 h-5 w-5 rounded-full bg-surface shadow transition peer-checked:translate-x-5" />
            </span>
        </label>
    );
}

export function SettingsView() {
    const { data } = useStore();
    const { user } = useAuth();
    const dispatch = useDispatch();
    const toast = useToast();
    const confirm = useConfirm();
    const fileInput = useRef<HTMLInputElement>(null);

    const exportData = () => {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `careerforge-backup-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        toast("Backup downloaded.");
    };

    const importData = async (file: File) => {
        try {
            const parsed = normalizeData(JSON.parse(await file.text()));
            if (!parsed) throw new Error("bad");
            confirm.ask({
                title: "Replace your data?",
                message: "Importing replaces everything currently stored in this browser with the backup's contents. Resume files are not part of backups.",
                confirmLabel: "Import",
                onConfirm: () => {
                    dispatch({ type: "data/import", data: parsed });
                    toast("Backup imported.");
                },
            });
        } catch {
            toast("That file isn't a valid CareerForge backup.", "error");
        }
    };

    const resetAll = () =>
        confirm.ask({
            title: "Delete all data?",
            message: "This permanently removes your profile, applications, resumes (including files), skills, practice history and activity from this browser. Consider exporting a backup first.",
            confirmLabel: "Delete everything",
            onConfirm: async () => {
                dispatch({ type: "data/reset" });
                try {
                    await fileStore.clear();
                } catch {
                    /* nothing stored */
                }
                toast("All data deleted.", "info");
            },
        });

    return (
        <div className="space-y-8">
            <PageHeader color="sunset" icon="settings" title="Settings" subtitle="Control how CareerForge looks and behaves, and manage your data." />

            <section className="card space-y-3 p-6">
                <h2 className="text-base font-semibold">Appearance</h2>
                <div role="radiogroup" aria-label="Theme" className="grid gap-2 sm:grid-cols-3">
                    {(["dark", "light", "system"] as const).map((t) => (
                        <button key={t} role="radio" aria-checked={data.settings.theme === t} onClick={() => switchTheme(t, () => dispatch({ type: "settings/update", settings: { theme: t } }))}
                            className={`flex items-center gap-3 rounded-xl border p-4 text-left text-sm transition ${data.settings.theme === t ? "border-accent bg-sunset-soft" : "border-line-strong hover:border-accent/50"}`}>
                            <Icon name={t === "dark" ? "moon" : t === "light" ? "sun" : "settings"} className="h-4 w-4" />
                            <span><span className="block font-semibold capitalize">{t === "system" ? "Match system" : `${t} mode`}</span><span className="text-xs text-ink-soft">{t === "dark" ? "The signature look" : t === "light" ? "Bright and crisp" : "Follows your OS"}</span></span>
                        </button>
                    ))}
                </div>
            </section>

            <section className="card space-y-3 p-6">
                <h2 className="text-base font-semibold">Experience</h2>
                <Toggle
                    label="Show contextual tips"
                    description="Tip cards on the dashboard, tracker, resume, skills and interview pages."
                    checked={data.settings.showTips}
                    onChange={(v) => dispatch({ type: "settings/update", settings: { showTips: v } })}
                />
                <Toggle
                    label="HUD effects"
                    description="Holographic grid, scanlines, corner frames and the boot sequence (dark mode)."
                    checked={data.settings.hud}
                    onChange={(v) => dispatch({ type: "settings/update", settings: { hud: v } })}
                />
                <Toggle
                    label="Forger voice"
                    description="Forger reads its answers aloud using your browser's speech engine."
                    checked={data.settings.voice}
                    onChange={(v) => dispatch({ type: "settings/update", settings: { voice: v } })}
                />
                <Toggle
                    label="Interface sounds"
                    description="Soft tones when Forger answers and when you reach a milestone or level."
                    checked={data.settings.sounds}
                    onChange={(v) => dispatch({ type: "settings/update", settings: { sounds: v } })}
                />
                <Toggle
                    label="Show daily reflections"
                    description="The daily reflection on your dashboard and an optional supportive note when you record a rejection."
                    checked={data.settings.showReflections}
                    onChange={(v) => dispatch({ type: "settings/update", settings: { showReflections: v } })}
                />
                <Toggle
                    label="Reduce motion"
                    description="Turns off animations and confetti. Your system's reduced-motion setting is always respected too."
                    checked={data.settings.reduceMotion}
                    onChange={(v) => dispatch({ type: "settings/update", settings: { reduceMotion: v } })}
                />
            </section>

            <AccountSection />

            <section className="card space-y-4 p-6">
                <h2 className="text-base font-semibold">Your data</h2>
                <p className="flex items-start gap-2 rounded-2xl bg-teal-soft p-4 text-sm">
                    <Icon name="lock" className="mt-0.5 h-4 w-4 shrink-0" />
                    {user
                        ? "Your workspace syncs to your account automatically. Uploaded resume files stay in this browser for now; their text and analyses are saved to your account."
                        : "You're not signed in, so everything is stored only in this browser. Clearing browser data erases it. Create an account to keep it safe."}
                </p>
                <div className="flex flex-wrap gap-3">
                    <button className="btn btn-secondary" onClick={exportData}><Icon name="download" className="h-4 w-4" /> Export backup (JSON)</button>
                    <button className="btn btn-secondary" onClick={() => fileInput.current?.click()}><Icon name="upload" className="h-4 w-4" /> Import backup</button>
                    <input
                        ref={fileInput}
                        type="file"
                        accept="application/json,.json"
                        className="sr-only"
                        tabIndex={-1}
                        aria-hidden="true"
                        onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) importData(f);
                            e.target.value = "";
                        }}
                    />
                </div>
                <p className="text-xs text-ink-soft">Backups include profile, applications, resume text and analyses, skills, practice sessions and activity. Resume files themselves aren&apos;t included.</p>
            </section>

            <section className="card border-danger/40 p-6">
                <h2 className="text-base font-semibold text-danger">Danger zone</h2>
                <p className="mt-1 text-sm text-ink-soft">Start over with a clean slate. Your settings are kept.</p>
                <button className="btn btn-danger mt-4" onClick={resetAll}><Icon name="trash" className="h-4 w-4" /> Delete all data</button>
            </section>

            <ConfirmDialog {...confirm.props} />
        </div>
    );
}

/** Account controls: verification, server export, permanent deletion. */
function AccountSection() {
    const { user, status, logout, refresh } = useAuth();
    const toast = useToast();
    const confirm = useConfirm();
    const router = useRouter();
    const [busy, setBusy] = useState(false);

    if (status === "loading") return null;
    if (!user) {
        return (
            <section className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
                <div className="flex-1">
                    <h2 className="text-base font-semibold">Account</h2>
                    <p className="mt-1 text-sm text-ink-soft">Create an account to save your workspace and use it on any device. Your current progress comes with you.</p>
                </div>
                <div className="flex gap-2">
                    <Link href="/register" className="btn btn-primary">Create account</Link>
                    <Link href="/login" className="btn btn-secondary">Log in</Link>
                </div>
            </section>
        );
    }

    const exportAccount = async () => {
        try {
            const body = await api.exportAccount();
            const url = URL.createObjectURL(new Blob([JSON.stringify(body, null, 2)], { type: "application/json" }));
            const a = document.createElement("a");
            a.href = url;
            a.download = `careerforge-account-${new Date().toISOString().slice(0, 10)}.json`;
            a.click();
            URL.revokeObjectURL(url);
        } catch (e) {
            toast(e instanceof ApiError ? e.message : "Export failed.", "error");
        }
    };

    return (
        <section className="card space-y-4 p-6">
            <h2 className="text-base font-semibold">Account</h2>
            <div className="flex flex-wrap items-center gap-3 rounded-xl bg-surface-2/50 p-4">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-accent to-accent-2 font-bold text-white">{user.name.charAt(0).toUpperCase()}</span>
                <div className="min-w-0 flex-1">
                    <p className="font-semibold">{user.name}</p>
                    <p className="truncate text-sm text-ink-soft">{user.email}</p>
                </div>
                {user.email_verified ? (
                    <span className="chip text-success"><Icon name="check" className="h-3.5 w-3.5" /> Verified</span>
                ) : (
                    <button className="btn btn-secondary btn-sm" disabled={busy} onClick={async () => {
                        setBusy(true);
                        try { await api.resendVerification(); toast("Verification email sent."); } catch (e) { toast(e instanceof ApiError ? e.message : "Couldn't send email.", "error"); } finally { setBusy(false); refresh(); }
                    }}>Resend verification email</button>
                )}
            </div>
            <div className="flex flex-wrap gap-3">
                <button className="btn btn-secondary" onClick={exportAccount}><Icon name="download" className="h-4 w-4" /> Download my account data</button>
                <button className="btn btn-secondary" onClick={async () => { await logout(); router.push("/"); }}>Log out</button>
                <button className="btn btn-ghost text-danger" onClick={() => confirm.ask({
                    title: "Delete your account?",
                    message: "This permanently deletes your account and all saved data from our servers. This can't be undone.",
                    confirmLabel: "Delete account",
                    onConfirm: async () => {
                        try {
                            await api.deleteAccount();
                            await logout();
                            toast("Your account was deleted.", "info");
                            router.push("/");
                        } catch (e) {
                            toast(e instanceof ApiError ? e.message : "Couldn't delete account.", "error");
                        }
                    },
                })}><Icon name="trash" className="h-4 w-4" /> Delete account</button>
            </div>
            <ConfirmDialog {...confirm.props} />
        </section>
    );
}
