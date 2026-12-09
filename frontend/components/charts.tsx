"use client";

import { useState } from "react";

// Hand-built, dependency-free charts. Rules followed: one axis, thin marks with
// rounded data-ends, gaps between bars, labels in text ink (never the series color),
// hover/focus tooltips, and a table view so nothing relies on color alone.

export type BarDatum = { label: string; value: number; color: string; symbol?: string; hint?: string };

/** Horizontal bars, each directly labeled: good for comparing a handful of categories. */
export function HBarChart({ data, title, unit = "" }: { data: BarDatum[]; title: string; unit?: string }) {
    const max = Math.max(1, ...data.map((d) => d.value));
    const total = data.reduce((s, d) => s + d.value, 0);
    return (
        <figure>
            <figcaption className="sr-only">{title}</figcaption>
            <ul className="space-y-2">
                {data.map((d) => {
                    const pct = total ? Math.round((d.value / total) * 100) : 0;
                    return (
                        <li key={d.label} className="group grid grid-cols-[minmax(7rem,9rem)_1fr_2.5rem] items-center gap-3 text-sm">
                            <span className="flex items-center gap-1.5 truncate font-medium">
                                <span aria-hidden="true" className="w-4 text-center text-xs">{d.symbol}</span>
                                {d.label}
                            </span>
                            <div className="relative h-5" tabIndex={0} aria-label={`${d.label}: ${d.value}${unit} (${pct}% of total)`}>
                                <div className="absolute inset-y-0 left-0 right-0 rounded-full bg-surface-3" />
                                <div
                                    className="absolute inset-y-0 left-0 rounded-r-full rounded-l-sm transition-[width] duration-700 ease-out group-hover:brightness-110"
                                    style={{ width: d.value ? `max(6px, ${(d.value / max) * 100}%)` : 0, background: d.color }}
                                />
                                <span className="pointer-events-none absolute -top-9 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg border border-line bg-surface px-2 py-1 text-xs font-semibold opacity-0 shadow-[var(--shadow-sticker)] transition-colors group-hover:opacity-100 group-focus-within:opacity-100">
                                    {d.label}: {d.value}{unit} · {pct}%
                                </span>
                            </div>
                            <span className="text-right font-semibold tabular-nums">{d.value}</span>
                        </li>
                    );
                })}
            </ul>
        </figure>
    );
}

/** Vertical columns over time (single series). */
export function ColumnChart({
    data, title, color = "var(--color-sunset)", formatLabel,
}: {
    data: { key: string | number; value: number; label: string }[];
    title: string;
    color?: string;
    formatLabel?: (label: string) => string;
}) {
    const [showTable, setShowTable] = useState(false);
    const max = Math.max(1, ...data.map((d) => d.value));
    // nice round gridline values
    const step = max <= 4 ? 1 : Math.ceil(max / 4);
    const top = step * Math.ceil(max / step);
    const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step);

    return (
        <figure>
            <div className="mb-2 flex justify-end">
                <button className="text-xs font-semibold text-ink-soft underline decoration-dotted underline-offset-4 hover:text-ink" onClick={() => setShowTable((s) => !s)}>
                    {showTable ? "Show chart" : "Show as table"}
                </button>
            </div>
            <figcaption className="sr-only">{title}</figcaption>
            {showTable ? (
                <table className="w-full text-sm">
                    <thead>
                        <tr className="text-left text-xs text-ink-soft">
                            <th className="py-1 font-semibold">Week of</th>
                            <th className="py-1 text-right font-semibold">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.map((d) => (
                            <tr key={d.key} className="border-t border-line">
                                <td className="py-1">{d.label}</td>
                                <td className="py-1 text-right tabular-nums">{d.value}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            ) : (
                <div className="relative grid grid-cols-[1.75rem_1fr] gap-2">
                    {/* y axis labels */}
                    <div className="relative h-40 text-right text-[11px] text-ink-soft" aria-hidden="true">
                        {ticks.map((t) => (
                            <span key={t} className="absolute right-0 -translate-y-1/2 tabular-nums" style={{ bottom: `calc(${(t / top) * 100}% - 0.5em)` }}>
                                {t}
                            </span>
                        ))}
                    </div>
                    <div>
                        <div className="relative h-40">
                            {ticks.map((t) => (
                                <div key={t} className="absolute inset-x-0 border-t border-dashed border-line" style={{ bottom: `${(t / top) * 100}%` }} aria-hidden="true" />
                            ))}
                            <div className="absolute inset-0 flex items-end gap-[6px] border-b-2 border-line">
                                {data.map((d) => (
                                    <div key={d.key} className="group relative flex h-full flex-1 items-end justify-center" tabIndex={0} aria-label={`${d.label}: ${d.value}`}>
                                        <div
                                            className="w-full max-w-9 rounded-t-[4px] transition-[height] duration-700 ease-out group-hover:brightness-110"
                                            style={{ height: d.value ? `max(4px, ${(d.value / top) * 100}%)` : 0, background: color }}
                                        />
                                        <span className="pointer-events-none absolute bottom-full z-10 mb-1 whitespace-nowrap rounded-lg border border-line bg-surface px-2 py-1 text-xs font-semibold opacity-0 shadow-[var(--shadow-sticker)] transition-colors group-hover:opacity-100 group-focus:opacity-100">
                                            {d.label}: {d.value}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="mt-1 flex gap-[6px] text-[11px] text-ink-soft" aria-hidden="true">
                            {data.map((d, i) => (
                                <span key={d.key} className="flex-1 truncate text-center">
                                    {i % 2 === data.length % 2 ? "" : formatLabel ? formatLabel(d.label) : d.label}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </figure>
    );
}
