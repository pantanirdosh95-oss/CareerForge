"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useStore } from "@/lib/store/StoreProvider";
import { ThemeToggle } from "../AppShell";
import { Logo } from "../brand/Logo";
import { Icon } from "../ui/Icon";

/** Close button for auth pages: back to where the visitor came from, or home. Escape works too. */
function ExitButton() {
    const router = useRouter();
    const exit = () => {
        const sameSite = typeof document !== "undefined" && document.referrer.startsWith(window.location.origin);
        if (sameSite && window.history.length > 1) router.back();
        else router.push("/");
    };
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") exit(); };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return (
        <button onClick={exit} className="btn btn-secondary btn-icon absolute right-4 top-4" aria-label="Close and go back" title="Close (Esc)">
            <Icon name="x" className="h-4 w-4" />
        </button>
    );
}

function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer?: ReactNode }) {
    return (
        <div className="relative flex min-h-screen flex-col">
            <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5">
                <Logo />
                <ThemeToggle />
            </header>
            <main className="flex flex-1 items-center justify-center px-5 pb-16">
                <div className="w-full max-w-md">
                    <div className="pointer-events-none absolute left-1/2 top-1/3 -z-10 h-80 w-80 -translate-x-1/2 rounded-full bg-accent/20 blur-3xl" aria-hidden="true" />
                    <div className="card relative p-7 sm:p-9 motion-safe:animate-rise">
                        <ExitButton />
                        <h1 className="pr-10 text-2xl font-bold tracking-tight">{title}</h1>
                        <p className="mt-1.5 text-sm text-ink-soft">{subtitle}</p>
                        <div className="mt-7">{children}</div>
                    </div>
                    {footer && <div className="mt-5 text-center text-sm text-ink-soft">{footer}</div>}
                </div>
            </main>
        </div>
    );
}

function Field({ label, type = "text", value, onChange, autoComplete, error, hint, right, autoFocus }: {
    label: string; type?: string; value: string; onChange: (v: string) => void; autoComplete?: string; error?: string; hint?: ReactNode; right?: ReactNode; autoFocus?: boolean;
}) {
    const id = label.toLowerCase().replace(/\W+/g, "-");
    return (
        <div>
            <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
            <div className="relative">
                <input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} autoFocus={autoFocus}
                    aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-err` : undefined} className={`input ${right ? "pr-11" : ""}`} />
                {right && <div className="absolute inset-y-0 right-1.5 flex items-center">{right}</div>}
            </div>
            {error ? <p id={`${id}-err`} className="mt-1 text-xs font-medium text-danger">{error}</p> : hint ? <div className="mt-1 text-xs text-ink-soft">{hint}</div> : null}
        </div>
    );
}

function PasswordField({ value, onChange, label = "Password", autoComplete, withMeter = false }: { value: string; onChange: (v: string) => void; label?: string; autoComplete: string; withMeter?: boolean }) {
    const [show, setShow] = useState(false);
    const checks = [value.length >= 10, /[a-zA-Z]/.test(value) && /[^a-zA-Z]/.test(value), value.length >= 14];
    const score = checks.filter(Boolean).length;
    return (
        <div>
            <Field
                label={label} type={show ? "text" : "password"} value={value} onChange={onChange} autoComplete={autoComplete}
                right={<button type="button" className="btn btn-ghost btn-icon" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"}><Icon name={show ? "eye" : "lock"} className="h-4 w-4" /></button>}
            />
            {withMeter && (
                <div className="mt-2">
                    <div className="flex gap-1" aria-hidden="true">
                        {[0, 1, 2].map((i) => <span key={i} className={`h-1 flex-1 rounded-full transition-colors ${i < score ? (score === 3 ? "bg-success" : score === 2 ? "bg-accent" : "bg-warning") : "bg-surface-3"}`} />)}
                    </div>
                    <p className="mt-1 text-xs text-ink-soft">At least 10 characters, with letters and a number or symbol.</p>
                </div>
            )}
        </div>
    );
}

function FormError({ message }: { message: string }) {
    if (!message) return null;
    return <p role="alert" className="flex items-start gap-2 rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger"><Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />{message}</p>;
}

function useAfterAuth() {
    const router = useRouter();
    const params = useSearchParams();
    const { data } = useStore();
    return () => {
        const next = params.get("next");
        router.push(next && next.startsWith("/") && !next.startsWith("//") ? next : data.profile ? "/dashboard" : "/onboarding");
    };
}

export function LoginView() {
    const { login, status } = useAuth();
    const go = useAfterAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        setError("");
        if (!email.trim() || !password) return setError("Enter your email and password.");
        setBusy(true);
        try {
            await login(email.trim(), password);
            go();
        } catch (err) {
            setError(err instanceof ApiError ? err.message : "Couldn't sign in. Please try again.");
        } finally {
            setBusy(false);
        }
    };

    return (
        <AuthShell title="Welcome back" subtitle="Log in to pick up right where you left off, on any device."
            footer={<>New to CareerForge? <Link href="/register" className="font-semibold text-accent-ink hover:underline">Create an account</Link></>}>
            {status === "offline" && <div className="mb-4"><FormError message="Can't reach the CareerForge server right now." /></div>}
            <form onSubmit={submit} noValidate className="space-y-4">
                <Field label="Email" type="email" value={email} onChange={setEmail} autoComplete="email" autoFocus />
                <PasswordField value={password} onChange={setPassword} autoComplete="current-password" />
                <div className="flex justify-end"><Link href="/forgot-password" className="text-xs font-medium text-accent-ink hover:underline">Forgot password?</Link></div>
                <FormError message={error} />
                <button type="submit" className="btn btn-primary w-full" disabled={busy}>{busy ? "Signing in…" : "Log in"}</button>
            </form>
        </AuthShell>
    );
}

export function RegisterView() {
    const { register } = useAuth();
    const go = useAfterAuth();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        setError("");
        if (!name.trim()) return setError("Please enter your name.");
        if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Enter a valid email address.");
        if (password.length < 10) return setError("Password must be at least 10 characters.");
        setBusy(true);
        try {
            await register(name.trim(), email.trim(), password);
            go();
        } catch (err) {
            setError(err instanceof ApiError ? err.message : "Couldn't create your account. Please try again.");
        } finally {
            setBusy(false);
        }
    };

    return (
        <AuthShell title="Create your account" subtitle="Save your roadmap, applications and progress, and access them from any device."
            footer={<>Already have an account? <Link href="/login" className="font-semibold text-accent-ink hover:underline">Log in</Link></>}>
            <form onSubmit={submit} noValidate className="space-y-4">
                <Field label="Name" value={name} onChange={setName} autoComplete="name" autoFocus />
                <Field label="Email" type="email" value={email} onChange={setEmail} autoComplete="email" />
                <PasswordField value={password} onChange={setPassword} autoComplete="new-password" withMeter />
                <FormError message={error} />
                <button type="submit" className="btn btn-primary w-full" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>
                <p className="text-center text-xs text-ink-soft">We&apos;ll send a link to verify your email. Read how we handle data in our <Link href="/privacy" className="underline">privacy notice</Link>.</p>
            </form>
        </AuthShell>
    );
}

export function ForgotPasswordView() {
    const [email, setEmail] = useState("");
    const [sent, setSent] = useState(false);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const submit = async (e: FormEvent) => {
        e.preventDefault();
        setError("");
        if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Enter a valid email address.");
        setBusy(true);
        try {
            await api.forgotPassword(email.trim());
            setSent(true);
        } catch (err) {
            setError(err instanceof ApiError ? err.message : "Please try again.");
        } finally {
            setBusy(false);
        }
    };
    return (
        <AuthShell title="Reset your password" subtitle="Enter your account email and we'll send you a reset link."
            footer={<Link href="/login" className="font-semibold text-accent-ink hover:underline">Back to log in</Link>}>
            {sent ? (
                <p className="flex items-start gap-2 rounded-lg bg-success/10 px-3 py-3 text-sm"><Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-success" />If an account exists for {email}, a reset link is on its way. It expires in 1 hour.</p>
            ) : (
                <form onSubmit={submit} noValidate className="space-y-4">
                    <Field label="Email" type="email" value={email} onChange={setEmail} autoComplete="email" autoFocus />
                    <FormError message={error} />
                    <button type="submit" className="btn btn-primary w-full" disabled={busy}>{busy ? "Sending…" : "Send reset link"}</button>
                </form>
            )}
        </AuthShell>
    );
}

export function ResetPasswordView() {
    const params = useSearchParams();
    const router = useRouter();
    const token = params.get("token") ?? "";
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const submit = async (e: FormEvent) => {
        e.preventDefault();
        setError("");
        if (password.length < 10) return setError("Password must be at least 10 characters.");
        setBusy(true);
        try {
            await api.resetPassword(token, password);
            router.push("/login?reset=1");
        } catch (err) {
            setError(err instanceof ApiError ? err.message : "Please try again.");
        } finally {
            setBusy(false);
        }
    };
    return (
        <AuthShell title="Choose a new password" subtitle="You'll be signed out on other devices for security.">
            {!token ? <FormError message="This reset link is missing its token. Request a new one." /> : (
                <form onSubmit={submit} noValidate className="space-y-4">
                    <PasswordField label="New password" value={password} onChange={setPassword} autoComplete="new-password" withMeter />
                    <FormError message={error} />
                    <button type="submit" className="btn btn-primary w-full" disabled={busy}>{busy ? "Saving…" : "Save new password"}</button>
                </form>
            )}
        </AuthShell>
    );
}

export function VerifyEmailView() {
    const params = useSearchParams();
    const { refresh } = useAuth();
    const token = params.get("token") ?? "";
    const [state, setState] = useState<"working" | "done" | "error">(token ? "working" : "error");
    const [message, setMessage] = useState(token ? "" : "This verification link is incomplete.");
    useEffect(() => {
        if (!token) return;
        api.verify(token).then(
            () => { setState("done"); refresh(); },
            (err) => { setState("error"); setMessage(err instanceof ApiError ? err.message : "Verification failed."); }
        );
    }, [token, refresh]);
    return (
        <AuthShell title={state === "done" ? "Email verified" : state === "working" ? "Verifying…" : "Couldn't verify"} subtitle={state === "done" ? "Your account is secured. Thanks for confirming." : "Confirming your email address."}>
            {state === "done" && <Link href="/dashboard" className="btn btn-primary w-full">Go to dashboard <Icon name="arrowRight" className="h-4 w-4" /></Link>}
            {state === "error" && <FormError message={message} />}
        </AuthShell>
    );
}
