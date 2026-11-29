// Greeting helpers.

export function greetingFor(now: number) {
    const h = new Date(now).getHours();
    return h < 5 ? "Working late" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export function longDate(now: number) {
    return new Date(now).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
}

/** Local time, e.g. "9:42 PM" (format follows the visitor's locale). */
export function clockTime(now: number) {
    return new Date(now).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}
