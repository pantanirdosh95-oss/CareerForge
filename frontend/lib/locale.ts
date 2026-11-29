// Friendly, permission-free locale helpers for greetings.

/** "America/New_York" -> "New York". Uses the browser's time zone, no location permission needed. */
export function cityFromTimeZone(): string | null {
    try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        if (!tz || !tz.includes("/") || tz.startsWith("Etc/")) return null;
        return tz.split("/").pop()!.replace(/_/g, " ");
    } catch {
        return null;
    }
}

export function greetingFor(now: number) {
    const h = new Date(now).getHours();
    return h < 5 ? "Working late" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export function longDate(now: number) {
    return new Date(now).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
}
