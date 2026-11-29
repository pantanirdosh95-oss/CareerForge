// Progress indicators. They only ever display values passed in from selectors,
// so they always reflect real user data.

export function ProgressBar({
    value, label, color = "bg-pineapple", showValue = true, size = "md",
}: {
    value: number; // 0-100
    label: string;
    color?: string;
    showValue?: boolean;
    size?: "sm" | "md";
}) {
    const v = Math.max(0, Math.min(100, Math.round(value)));
    return (
        <div>
            {showValue && (
                <div className="mb-1 flex items-center justify-between text-xs font-semibold text-ink-soft">
                    <span>{label}</span>
                    <span className="tabular-nums text-ink">{v}%</span>
                </div>
            )}
            <div
                role="progressbar"
                aria-label={label}
                aria-valuenow={v}
                aria-valuemin={0}
                aria-valuemax={100}
                className={`overflow-hidden rounded-full bg-surface-3 ${size === "sm" ? "h-1.5" : "h-2.5"}`}
            >
                <div className={`h-full rounded-full ${color} transition-[width] duration-1000 ease-[cubic-bezier(0.2,0.8,0.2,1)]`} style={{ width: `${v}%` }} />
            </div>
        </div>
    );
}

export function ProgressRing({
    value, size = 140, stroke = 14, color = "var(--color-pineapple)", label, children,
}: {
    value: number;
    size?: number;
    stroke?: number;
    color?: string;
    label: string;
    children?: React.ReactNode;
}) {
    const v = Math.max(0, Math.min(100, value));
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    return (
        <div className="relative inline-grid place-items-center" style={{ width: size, height: size }} role="img" aria-label={`${label}: ${Math.round(v)}%`}>
            <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
                <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-surface-3)" strokeWidth={stroke} />
                <circle
                    cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
                    strokeDasharray={c} strokeDashoffset={c * (1 - v / 100)}
                    style={{ transition: "stroke-dashoffset 1.1s cubic-bezier(0.2,0.8,0.2,1)", filter: `drop-shadow(0 0 6px ${color})` }}
                />
            </svg>
            <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
        </div>
    );
}
