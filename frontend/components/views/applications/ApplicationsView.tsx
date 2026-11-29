"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { REFLECTIONS, citation } from "@/lib/content/stoic";
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useStore } from "@/lib/store/StoreProvider";
import { applicationStats } from "@/lib/selectors";
import { APPLICATION_STATUSES, type Application, type ApplicationStatus } from "@/lib/types";
import { STATUS_META } from "../../theme";
import { TipCard } from "../../TipCard";
import { EmptyState, PageHeader, Segmented, StatusBadge, formatDate, useConfirm } from "../../ui/Bits";
import { Icon } from "../../ui/Icon";
import { ConfirmDialog, Modal } from "../../ui/Modal";
import { useToast } from "../../ui/Toast";
import { ApplicationForm } from "./ApplicationForm";

type View = "list" | "cards" | "timeline" | "kanban";
type Sort = "updated" | "newest" | "oldest" | "company" | "deadline" | "salary";

const SORTS: Record<Sort, { label: string; fn: (a: Application, b: Application) => number }> = {
    updated: { label: "Recently updated", fn: (a, b) => b.updatedAt - a.updatedAt },
    newest: { label: "Newest added", fn: (a, b) => b.createdAt - a.createdAt },
    oldest: { label: "Oldest added", fn: (a, b) => a.createdAt - b.createdAt },
    company: { label: "Company A–Z", fn: (a, b) => a.company.localeCompare(b.company) },
    deadline: {
        label: "Deadline (soonest)",
        fn: (a, b) => (a.deadline || "9999").localeCompare(b.deadline || "9999"),
    },
    salary: { label: "Salary (highest)", fn: (a, b) => (b.salaryMax ?? b.salaryMin ?? -1) - (a.salaryMax ?? a.salaryMin ?? -1) },
};

const VIEW_KEY = "careerforge:tracker-view";

export function formatSalary(a: Application) {
    const f = (n: number) => (n >= 1000 ? `$${Math.round(n / 1000)}k` : `$${n}`);
    if (a.salaryMin !== null && a.salaryMax !== null) return `${f(a.salaryMin)}–${f(a.salaryMax)}`;
    if (a.salaryMin !== null) return `${f(a.salaryMin)}+`;
    if (a.salaryMax !== null) return `up to ${f(a.salaryMax)}`;
    return null;
}

export function ApplicationsView() {
    const { data } = useStore();
    const dispatch = useDispatch();
    const toast = useToast();
    const router = useRouter();
    const params = useSearchParams();
    const confirm = useConfirm();

    const [view, setViewState] = useState<View>(() => {
        try {
            const saved = localStorage.getItem(VIEW_KEY);
            if (saved === "list" || saved === "cards" || saved === "timeline" || saved === "kanban") return saved;
        } catch { /* storage unavailable */ }
        return "cards";
    });
    const [query, setQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<ApplicationStatus | "all">("all");
    const [sort, setSort] = useState<Sort>("updated");
    const [form, setForm] = useState<{ open: boolean; editing: Application | null }>(() => ({ open: params.get("new") === "1", editing: null }));
    const [viewing, setViewing] = useState<Application | null>(null);
    // Forge can pre-fill a new application: /applications?new=1&company=...&title=...
    const [prefill] = useState(() => ({ company: params.get("company") ?? "", title: params.get("title") ?? "" }));

    // ?new=1 (from dashboard buttons) opens the form once, then clean the URL
    useEffect(() => {
        if (params.get("new") === "1") router.replace("/applications");
    }, [params, router]);

    const setView = (v: View) => {
        setViewState(v);
        try { localStorage.setItem(VIEW_KEY, v); } catch { /* ignore */ }
    };

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return data.applications
            .filter((a) => statusFilter === "all" || a.status === statusFilter)
            .filter((a) => !q || [a.company, a.title, a.location, a.notes].some((f) => f.toLowerCase().includes(q)))
            .sort(SORTS[sort].fn);
    }, [data.applications, query, statusFilter, sort]);

    const stats = applicationStats(data.applications);
    const live = viewing ? data.applications.find((a) => a.id === viewing.id) ?? null : null;

    const [rejected, setRejected] = useState<Application | null>(null);
    const setStatus = (a: Application, status: ApplicationStatus) => {
        if (a.status === status) return;
        dispatch({ type: "application/setStatus", id: a.id, status });
        toast(`${a.company} moved to ${status}`);
        if (status === "Rejected" && data.settings.showReflections) setRejected(a);
    };

    const remove = (a: Application) =>
        confirm.ask({
            title: "Delete this application?",
            message: <>This removes <strong>{a.title}</strong> at <strong>{a.company}</strong> and its status history. Your stats will update. This can&apos;t be undone.</>,
            onConfirm: () => {
                dispatch({ type: "application/delete", id: a.id });
                setViewing(null);
                toast("Application deleted.", "info");
            },
        });

    const actions = { onOpen: setViewing, onEdit: (a: Application) => setForm({ open: true, editing: a }), onDelete: remove, onStatus: setStatus };

    return (
        <div className="space-y-6">
            <PageHeader
                color="sky"
                icon="briefcase"
                title="Application Tracker"
                subtitle={`${stats.total} tracked · ${stats.submitted} submitted · ${stats.interviews} interview${stats.interviews === 1 ? "" : "s"} · ${stats.offers} offer${stats.offers === 1 ? "" : "s"}`}
                actions={
                    <button className="btn btn-primary" onClick={() => setForm({ open: true, editing: null })}>
                        <Icon name="plus" className="h-4 w-4" /> Add application
                    </button>
                }
            />

            <TipCard context="applications" />

            {/* Toolbar */}
            <div className="card flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
                <label className="relative flex-1">
                    <span className="sr-only">Search applications</span>
                    <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
                    <input className="input pl-9" placeholder="Search company, title, location, notes…" value={query} onChange={(e) => setQuery(e.target.value)} type="search" />
                </label>
                <div className="flex flex-wrap items-center gap-2">
                    <label className="sr-only" htmlFor="status-filter">Filter by status</label>
                    <select id="status-filter" className="input w-auto py-2" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as ApplicationStatus | "all")}>
                        <option value="all">All statuses</option>
                        {APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{s} ({stats.counts[s]})</option>)}
                    </select>
                    <label className="sr-only" htmlFor="sort">Sort</label>
                    <select id="sort" className="input w-auto py-2" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
                        {Object.entries(SORTS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
                    </select>
                    <Segmented
                        label="View"
                        value={view}
                        onChange={setView}
                        options={[
                            { value: "cards", label: "Cards", icon: "grid" },
                            { value: "list", label: "List", icon: "list" },
                            { value: "timeline", label: "Timeline", icon: "clock" },
                            { value: "kanban", label: "Board", icon: "columns" },
                        ]}
                    />
                </div>
            </div>

            {data.applications.length === 0 ? (
                <EmptyState
                    icon="briefcase"
                    color="sky"
                    title="Your tracker is empty"
                    action={<button className="btn btn-primary" onClick={() => setForm({ open: true, editing: null })}><Icon name="plus" className="h-4 w-4" /> Add your first application</button>}
                >
                    Save internships and jobs here, even as drafts. Every status change updates your dashboard and roadmap automatically.
                </EmptyState>
            ) : filtered.length === 0 && view !== "kanban" ? (
                <EmptyState icon="search" color="sky" title="No matches" action={<button className="btn btn-secondary" onClick={() => { setQuery(""); setStatusFilter("all"); }}>Clear filters</button>}>
                    Nothing matches your search or filter.
                </EmptyState>
            ) : view === "cards" ? (
                <CardsView apps={filtered} {...actions} />
            ) : view === "list" ? (
                <ListView apps={filtered} {...actions} />
            ) : view === "timeline" ? (
                <TimelineView apps={filtered} {...actions} />
            ) : (
                <KanbanView apps={filtered} {...actions} />
            )}

            {form.open && (
                <ApplicationForm
                    key={form.editing?.id ?? "new"}
                    open
                    initial={form.editing}
                    prefill={prefill}
                    onClose={() => setForm({ open: false, editing: null })}
                    onSave={(input) => {
                        if (form.editing) {
                            dispatch({ type: "application/update", id: form.editing.id, input });
                            toast("Changes saved.");
                        } else {
                            dispatch({ type: "application/add", input });
                            toast(`Added ${input.company}.`);
                        }
                        setForm({ open: false, editing: null });
                    }}
                />
            )}

            {live && <DetailModal app={live} onClose={() => setViewing(null)} {...actions} />}
            <ConfirmDialog {...confirm.props} />
            {rejected && <RejectionSupport app={rejected} onClose={() => setRejected(null)} />}
        </div>
    );
}

/** Optional, gentle support after a rejection: one reflection plus practical next steps. */
function RejectionSupport({ app, onClose }: { app: Application; onClose: () => void }) {
    const pool = REFLECTIONS.filter((r) => r.theme === "rejection");
    const r = pool[app.company.length % pool.length];
    return (
        <Modal open onClose={onClose} title={`About ${app.company}`} size="sm"
            footer={<><Link href="/settings" className="btn btn-ghost btn-sm" onClick={onClose}>Don&apos;t show these</Link><button className="btn btn-primary" onClick={onClose}>Continue</button></>}>
            <p className="text-sm text-ink-soft">Rejections are part of every search, including successful ones. If it helps, here&apos;s something to sit with:</p>
            <figure className="my-4 border-l-2 border-gold pl-4">
                <blockquote className="font-serif text-lg leading-snug">{r.kind === "quote" ? `“${r.text}”` : r.text}</blockquote>
                <figcaption className="mt-2 text-xs text-ink-soft">{citation(r)}</figcaption>
            </figure>
            <p className="mb-2 text-sm font-semibold">Practical next steps</p>
            <ul className="space-y-1.5 text-sm text-ink-soft">
                <li>• If you interviewed, a short thank-you and a request for feedback is appropriate.</li>
                <li>• Note what stage this ended at. Patterns across applications tell you what to work on.</li>
                <li>• Many companies welcome re-applications after 6–12 months.</li>
            </ul>
        </Modal>
    );
}

type Actions = {
    onOpen: (a: Application) => void;
    onEdit: (a: Application) => void;
    onDelete: (a: Application) => void;
    onStatus: (a: Application, s: ApplicationStatus) => void;
};

function StatusSelect({ app, onStatus, compact = false }: { app: Application; onStatus: Actions["onStatus"]; compact?: boolean }) {
    const m = STATUS_META[app.status];
    return (
        <select
            aria-label={`Change status for ${app.company}`}
            value={app.status}
            onChange={(e) => onStatus(app, e.target.value as ApplicationStatus)}
            onClick={(e) => e.stopPropagation()}
            className={`cursor-pointer rounded-full border border-line-strong font-semibold ${m.soft} ${m.text} ${compact ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-xs"}`}
        >
            {APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{STATUS_META[s].symbol} {s}</option>)}
        </select>
    );
}

function RowActions({ app, onEdit, onDelete }: Pick<Actions, "onEdit" | "onDelete"> & { app: Application }) {
    return (
        <div className="flex gap-1">
            <button className="btn btn-ghost btn-icon" onClick={(e) => { e.stopPropagation(); onEdit(app); }} aria-label={`Edit ${app.company}`}>
                <Icon name="edit" className="h-4 w-4" />
            </button>
            <button className="btn btn-ghost btn-icon hover:!bg-danger/15 hover:text-danger" onClick={(e) => { e.stopPropagation(); onDelete(app); }} aria-label={`Delete ${app.company}`}>
                <Icon name="trash" className="h-4 w-4" />
            </button>
        </div>
    );
}

function CompanyAvatar({ app }: { app: Application }) {
    return (
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-line font-display text-lg font-semibold text-white" style={{ background: STATUS_META[app.status].hex }} aria-hidden="true">
            {app.company.charAt(0).toUpperCase()}
        </span>
    );
}

function CardsView({ apps, ...a }: { apps: Application[] } & Actions) {
    return (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {apps.map((app) => {
                const salary = formatSalary(app);
                return (
                    <li key={app.id} className="card card-hover flex flex-col p-4 motion-safe:animate-rise">
                        <div className="flex items-start gap-3">
                            <CompanyAvatar app={app} />
                            <div className="min-w-0 flex-1">
                                <button className="block max-w-full truncate text-left text-base font-semibold hover:underline" onClick={() => a.onOpen(app)}>
                                    {app.company}
                                </button>
                                <p className="truncate text-sm text-ink-soft">{app.title}</p>
                            </div>
                            <RowActions app={app} onEdit={a.onEdit} onDelete={a.onDelete} />
                        </div>
                        <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
                            {app.location && <span className="chip"><Icon name="map" className="h-3 w-3" /> {app.location}</span>}
                            {salary && <span className="chip">{salary}</span>}
                            {app.deadline && <span className="chip"><Icon name="flag" className="h-3 w-3" /> Due {formatDate(app.deadline, { month: "short", day: "numeric" })}</span>}
                            {app.followUpDate && <span className="chip"><Icon name="bell" className="h-3 w-3" /> {formatDate(app.followUpDate, { month: "short", day: "numeric" })}</span>}
                        </div>
                        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                            <StatusSelect app={app} onStatus={a.onStatus} />
                            <span className="text-xs text-ink-soft">{app.appliedDate ? `Applied ${formatDate(app.appliedDate, { month: "short", day: "numeric" })}` : "Not applied yet"}</span>
                        </div>
                    </li>
                );
            })}
        </ul>
    );
}

function ListView({ apps, ...a }: { apps: Application[] } & Actions) {
    return (
        <div className="card overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
                <thead className="border-b-2 border-line bg-sky-soft text-left text-xs uppercase tracking-wide">
                    <tr>
                        <th className="px-4 py-3">Company & role</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Location</th>
                        <th className="px-4 py-3">Applied</th>
                        <th className="px-4 py-3">Deadline</th>
                        <th className="px-4 py-3"><span className="sr-only">Actions</span></th>
                    </tr>
                </thead>
                <tbody>
                    {apps.map((app) => (
                        <tr key={app.id} className="border-b border-line last:border-0 hover:bg-surface-2">
                            <td className="px-4 py-3">
                                <button className="text-left font-semibold hover:underline" onClick={() => a.onOpen(app)}>{app.company}</button>
                                <p className="text-xs text-ink-soft">{app.title}</p>
                            </td>
                            <td className="px-4 py-3"><StatusSelect app={app} onStatus={a.onStatus} compact /></td>
                            <td className="px-4 py-3 text-ink-soft">{app.location || "—"}</td>
                            <td className="px-4 py-3 text-ink-soft">{app.appliedDate ? formatDate(app.appliedDate) : "—"}</td>
                            <td className="px-4 py-3 text-ink-soft">{app.deadline ? formatDate(app.deadline) : "—"}</td>
                            <td className="px-4 py-3"><RowActions app={app} onEdit={a.onEdit} onDelete={a.onDelete} /></td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function TimelineView({ apps, ...a }: { apps: Application[] } & Actions) {
    // Chronological by applied date (or created date for drafts), grouped by month
    const groups = useMemo(() => {
        const dated = apps
            .map((app) => ({ app, ts: app.appliedDate ? new Date(`${app.appliedDate}T00:00:00`).getTime() : app.createdAt }))
            .sort((x, y) => y.ts - x.ts);
        const map = new Map<string, typeof dated>();
        for (const d of dated) {
            const key = formatDate(d.ts, { month: "long", year: "numeric" });
            map.set(key, [...(map.get(key) ?? []), d]);
        }
        return [...map.entries()];
    }, [apps]);

    return (
        <div className="card p-6">
            {groups.map(([month, list]) => (
                <section key={month} className="mb-6 last:mb-0">
                    <h3 className="mb-3 inline-block rounded-full border border-line bg-gold px-3 py-1 text-sm font-semibold">{month}</h3>
                    <ol className="relative ml-3 space-y-4 border-l-2 border-dotted border-line pl-6">
                        {list.map(({ app, ts }) => (
                            <li key={app.id} className="relative">
                                <span className="absolute -left-[35px] top-2 grid h-5 w-5 place-items-center rounded-full border border-line text-[10px] text-white" style={{ background: STATUS_META[app.status].hex }} aria-hidden="true">
                                    {STATUS_META[app.status].symbol}
                                </span>
                                <div className="flex flex-col gap-2 rounded-2xl border border-line bg-surface p-3 sm:flex-row sm:items-center">
                                    <div className="min-w-0 flex-1">
                                        <button className="font-semibold hover:underline" onClick={() => a.onOpen(app)}>{app.company} · {app.title}</button>
                                        <p className="text-xs text-ink-soft">
                                            {app.appliedDate ? "Applied" : "Saved"} {formatDate(ts, { month: "short", day: "numeric" })} · {app.statusHistory.length} status update{app.statusHistory.length === 1 ? "" : "s"}
                                        </p>
                                    </div>
                                    <StatusSelect app={app} onStatus={a.onStatus} compact />
                                </div>
                            </li>
                        ))}
                    </ol>
                </section>
            ))}
        </div>
    );
}

function KanbanView({ apps, ...a }: { apps: Application[] } & Actions) {
    const [dragId, setDragId] = useState<string | null>(null);
    const [over, setOver] = useState<ApplicationStatus | null>(null);

    return (
        <div>
            <p className="mb-3 text-xs text-ink-soft">Drag cards between columns, or use each card&apos;s status menu (keyboard friendly).</p>
            <div className="flex gap-4 overflow-x-auto pb-4">
                {APPLICATION_STATUSES.map((status) => {
                    const m = STATUS_META[status];
                    const col = apps.filter((x) => x.status === status);
                    return (
                        <section
                            key={status}
                            aria-label={`${status} column, ${col.length} applications`}
                            onDragOver={(e) => { e.preventDefault(); setOver(status); }}
                            onDragLeave={() => setOver((o) => (o === status ? null : o))}
                            onDrop={(e) => {
                                e.preventDefault();
                                const app = apps.find((x) => x.id === (dragId ?? e.dataTransfer.getData("text/plain")));
                                if (app) a.onStatus(app, status);
                                setDragId(null);
                                setOver(null);
                            }}
                            className={`flex w-64 shrink-0 flex-col rounded-2xl border border-line p-3 transition ${over === status ? "scale-[1.02] bg-gold-soft" : "bg-surface/60"}`}
                        >
                            <header className="mb-3 flex items-center justify-between">
                                <span className="flex items-center gap-2 font-semibold">
                                    <span className="h-3 w-3 rounded-full border border-line" style={{ background: m.hex }} aria-hidden="true" />
                                    {status}
                                </span>
                                <span className="chip bg-surface-2">{col.length}</span>
                            </header>
                            <ul className="flex min-h-24 flex-col gap-2">
                                {col.map((app) => (
                                    <li
                                        key={app.id}
                                        draggable
                                        onDragStart={(e) => { setDragId(app.id); e.dataTransfer.setData("text/plain", app.id); e.dataTransfer.effectAllowed = "move"; }}
                                        onDragEnd={() => { setDragId(null); setOver(null); }}
                                        className={`cursor-grab rounded-2xl border border-line bg-surface p-3 shadow-[var(--shadow-sticker)] active:cursor-grabbing ${dragId === app.id ? "opacity-50" : ""}`}
                                    >
                                        <button className="block w-full truncate text-left font-semibold hover:underline" onClick={() => a.onOpen(app)}>{app.company}</button>
                                        <p className="truncate text-xs text-ink-soft">{app.title}</p>
                                        <div className="mt-2"><StatusSelect app={app} onStatus={a.onStatus} compact /></div>
                                    </li>
                                ))}
                                {col.length === 0 && <li className="grid flex-1 place-items-center rounded-2xl border-2 border-dashed border-line p-3 text-center text-xs text-ink-soft">Drop here</li>}
                            </ul>
                        </section>
                    );
                })}
            </div>
        </div>
    );
}

function DetailModal({ app, onClose, ...a }: { app: Application; onClose: () => void } & Actions) {
    const { data } = useStore();
    const resume = data.resumes.find((r) => r.id === app.resumeId);
    const salary = formatSalary(app);
    return (
        <Modal
            open
            onClose={onClose}
            title={`${app.company} · ${app.title}`}
            size="lg"
            accent="bg-sky-soft"
            footer={
                <>
                    <button className="btn btn-danger" onClick={() => a.onDelete(app)}><Icon name="trash" className="h-4 w-4" /> Delete</button>
                    <button className="btn btn-primary" onClick={() => { onClose(); a.onEdit(app); }}><Icon name="edit" className="h-4 w-4" /> Edit</button>
                </>
            }
        >
            <div className="grid gap-6 md:grid-cols-[1fr_220px]">
                <div className="space-y-4 text-sm">
                    <div className="flex flex-wrap items-center gap-2">
                        <StatusSelect app={app} onStatus={a.onStatus} />
                        {app.location && <span className="chip"><Icon name="map" className="h-3 w-3" /> {app.location}</span>}
                        {salary && <span className="chip">{salary}</span>}
                    </div>
                    <dl className="grid grid-cols-2 gap-3">
                        <Info label="Applied" value={app.appliedDate ? formatDate(app.appliedDate) : "—"} />
                        <Info label="Deadline" value={app.deadline ? formatDate(app.deadline) : "—"} />
                        <Info label="Follow up" value={app.followUpDate ? formatDate(app.followUpDate) : "—"} />
                        <Info label="Resume" value={resume ? resume.name : "None attached"} />
                    </dl>
                    {app.link && (
                        <a href={app.link} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                            <Icon name="external" className="h-4 w-4" /> Open posting
                        </a>
                    )}
                    <div>
                        <h3 className="mb-1 font-semibold">Job description</h3>
                        <p className="max-h-48 overflow-y-auto whitespace-pre-wrap rounded-xl bg-surface-2 p-3 text-ink-soft">{app.description || "Not added. Paste it via Edit to analyze your resume against it."}</p>
                    </div>
                    <div>
                        <h3 className="mb-1 font-semibold">Notes</h3>
                        <p className="whitespace-pre-wrap rounded-xl bg-surface-2 p-3 text-ink-soft">{app.notes || "No notes yet."}</p>
                    </div>
                </div>
                <div>
                    <h3 className="mb-2 font-semibold">Status history</h3>
                    <ol className="space-y-2 border-l-2 border-dashed border-line pl-4 text-sm">
                        {[...app.statusHistory].reverse().map((h, i) => (
                            <li key={`${h.at}-${i}`} className="relative">
                                <span className="absolute -left-[23px] top-1 h-3 w-3 rounded-full border border-line" style={{ background: STATUS_META[h.status].hex }} aria-hidden="true" />
                                <StatusBadge status={h.status} />
                                <p className="mt-0.5 text-xs text-ink-soft">{formatDate(h.at, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </div>
        </Modal>
    );
}

function Info({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-xl border border-line bg-surface px-3 py-2">
            <dt className="text-xs font-semibold text-ink-soft">{label}</dt>
            <dd className="truncate font-medium">{value}</dd>
        </div>
    );
}
