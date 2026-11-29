// Thin client for the CareerForge API (proxied at /api by Next.js).

export type User = { id: string; email: string; name: string; email_verified: boolean };
export type DataPayload = { data: unknown | null; version: number; updated_at: string | null };

export class ApiError extends Error {
    constructor(public status: number, message: string, public body?: unknown) {
        super(message);
    }
}

function messageFrom(body: unknown, fallback: string): string {
    if (body && typeof body === "object" && "detail" in body) {
        const d = (body as { detail: unknown }).detail;
        if (typeof d === "string") return d;
        // FastAPI validation errors: [{ msg: "Value error, Password must be..." }]
        if (Array.isArray(d) && d[0]?.msg) return String(d[0].msg).replace(/^Value error, /, "");
    }
    return fallback;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
    let res: Response;
    try {
        res = await fetch(`/api${path}`, {
            ...init,
            credentials: "same-origin",
            headers: { "Content-Type": "application/json", ...(init.headers ?? {}) },
        });
    } catch {
        throw new ApiError(0, "Can't reach the CareerForge server. Check your connection and try again.");
    }
    if (res.status === 204) return undefined as T;
    const body = await res.json().catch(() => null);
    if (!res.ok) throw new ApiError(res.status, messageFrom(body, res.status >= 500 ? "Something went wrong on our side. Please try again." : "Request failed."), body);
    return body as T;
}

const json = (body: unknown) => ({ body: JSON.stringify(body) });

export const api = {
    me: () => request<User>("/auth/me"),
    session: () => request<{ user: User | null }>("/auth/session"),
    register: (name: string, email: string, password: string) => request<User>("/auth/register", { method: "POST", ...json({ name, email, password }) }),
    login: (email: string, password: string) => request<User>("/auth/login", { method: "POST", ...json({ email, password }) }),
    logout: () => request<void>("/auth/logout", { method: "POST", ...json({}) }),
    verify: (token: string) => request<User>("/auth/verify", { method: "POST", ...json({ token }) }),
    resendVerification: () => request<void>("/auth/resend-verification", { method: "POST", ...json({}) }),
    forgotPassword: (email: string) => request<void>("/auth/forgot-password", { method: "POST", ...json({ email }) }),
    resetPassword: (token: string, password: string) => request<void>("/auth/reset-password", { method: "POST", ...json({ token, password }) }),
    getData: () => request<DataPayload>("/me/data"),
    putData: (data: unknown, base_version: number) => request<DataPayload>("/me/data", { method: "PUT", ...json({ data, base_version }) }),
    exportAccount: () => request<unknown>("/me/export"),
    deleteAccount: () => request<void>("/me", { method: "DELETE", ...json({}) }),
};
