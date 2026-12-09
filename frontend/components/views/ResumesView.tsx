"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { compareKeywords, resumeStructureChecks, scoreChecks } from "@/lib/analysis";
import { useDispatch, useStore } from "@/lib/store/StoreProvider";
import { fileStore } from "@/lib/store/storage";
import type { Resume, ResumeAnalysis } from "@/lib/types";
import { TipCard } from "../TipCard";
import { EmptyState, Expandable, PageHeader, SectionTitle, formatDate, useConfirm } from "../ui/Bits";
import { SelectField, TextArea, TextField } from "../ui/Field";
import { Icon } from "../ui/Icon";
import { ConfirmDialog, Modal } from "../ui/Modal";
import { ProgressRing } from "../ui/Progress";
import { useToast } from "../ui/Toast";

const LATEST = "latest";
const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPT = ".pdf,.docx,.doc,.txt,.md,application/pdf,text/plain";
const TEXT_TYPES = ["text/plain", "text/markdown"];

function isTextFile(f: File) {
    return TEXT_TYPES.includes(f.type) || /\.(txt|md)$/i.test(f.name);
}

function formatBytes(n: number) {
    return n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`;
}

function newId() {
    return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
}

export function ResumesView() {
    const { data } = useStore();
    const dispatch = useDispatch();
    const toast = useToast();
    const confirm = useConfirm();
    const uploadInput = useRef<HTMLInputElement>(null);
    const replaceInput = useRef<HTMLInputElement>(null);
    const replaceTarget = useRef<Resume | null>(null);

    const [busy, setBusy] = useState(false);
    const [dragging, setDragging] = useState(false);
    const [preview, setPreview] = useState<Resume | null>(null);
    const [renaming, setRenaming] = useState<Resume | null>(null);
    const [editingText, setEditingText] = useState<Resume | null>(null);
    const [selectedAnalysis, setSelectedAnalysis] = useState<{ resumeId: string; analysisId: string } | null>(null);

    const checkFile = (f: File) => {
        if (f.size > MAX_BYTES) return "Files must be 5 MB or smaller.";
        if (!/\.(pdf|docx?|txt|md)$/i.test(f.name)) return "Upload a PDF, Word, .txt or .md file.";
        return null;
    };

    const upload = async (f: File) => {
        const err = checkFile(f);
        if (err) return toast(err, "error");
        setBusy(true);
        try {
            const id = newId();
            await fileStore.put(id, f);
            const text = isTextFile(f) ? await f.text() : "";
            dispatch({
                type: "resume/add",
                resume: { id, name: f.name.replace(/\.[^.]+$/, ""), fileName: f.name, mimeType: f.type || "application/octet-stream", size: f.size, text },
            });
            toast(text ? "Resume uploaded and ready to analyze." : "Resume uploaded. Paste its text to enable analysis.");
        } catch {
            toast("Upload failed. Your browser may be blocking storage.", "error");
        } finally {
            setBusy(false);
        }
    };

    const replace = async (r: Resume, f: File) => {
        const err = checkFile(f);
        if (err) return toast(err, "error");
        setBusy(true);
        try {
            await fileStore.put(r.id, f);
            dispatch({ type: "resume/replaceFile", id: r.id, fileName: f.name, mimeType: f.type || "application/octet-stream", size: f.size, text: isTextFile(f) ? await f.text() : null });
            toast(`Replaced the file for “${r.name}”.`);
        } catch {
            toast("Couldn't replace the file.", "error");
        } finally {
            setBusy(false);
        }
    };

    const download = async (r: Resume) => {
        const blob = await fileStore.get(r.id).catch(() => undefined);
        if (!blob) return toast("The file isn't in this browser (it may have been imported from a backup).", "error");
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = r.fileName;
        a.click();
        URL.revokeObjectURL(url);
    };

    const remove = (r: Resume) =>
        confirm.ask({
            title: "Delete this resume?",
            message: <>“{r.name}” and its {r.analyses.length} analysis result{r.analyses.length === 1 ? "" : "s"} will be removed. Applications using it will be detached.</>,
            onConfirm: async () => {
                dispatch({ type: "resume/delete", id: r.id });
                await fileStore.delete(r.id).catch(() => undefined);
                toast("Resume deleted.", "info");
            },
        });

    const shown = useMemo(() => {
        if (!selectedAnalysis) return null;
        const r = data.resumes.find((x) => x.id === selectedAnalysis.resumeId);
        const a = selectedAnalysis.analysisId === LATEST ? r?.analyses[0] : r?.analyses.find((x) => x.id === selectedAnalysis.analysisId);
        return r && a ? { resume: r, analysis: a } : null;
    }, [selectedAnalysis, data.resumes]);

    return (
        <div className="space-y-8">
            <PageHeader
                color="rose"
                icon="file"
                title="Resume Center"
                subtitle="Store every version of your resume, compare it against real job descriptions, and get specific improvements."
                actions={
                    <button className="btn btn-primary" onClick={() => uploadInput.current?.click()} disabled={busy}>
                        <Icon name="upload" className="h-4 w-4" /> {busy ? "Uploading…" : "Upload resume"}
                    </button>
                }
            />
            <input ref={uploadInput} type="file" accept={ACCEPT} className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = ""; }} />
            <input ref={replaceInput} type="file" accept={ACCEPT} className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => { const f = e.target.files?.[0]; if (f && replaceTarget.current) replace(replaceTarget.current, f); e.target.value = ""; }} />

            <TipCard context="resumes" />

            {/* Drop zone + list */}
            <section>
                <SectionTitle>Your resumes</SectionTitle>
                <div
                    onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(e) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files?.[0]; if (f) upload(f); }}
                    className={`mb-4 rounded-2xl border-2 border-dashed p-5 text-center text-sm transition ${dragging ? "border-line bg-rose-soft" : "border-line bg-surface/60"}`}
                >
                    <p className="font-semibold">Drag & drop a resume here, or <button className="underline" onClick={() => uploadInput.current?.click()}>browse</button></p>
                    <p className="mt-1 text-xs text-ink-soft">PDF, Word, .txt or .md · up to 5 MB · stored only in this browser</p>
                </div>

                {data.resumes.length === 0 ? (
                    <EmptyState icon="file" color="rose" title="No resumes yet">
                        Upload your current resume to get started. You can keep multiple versions (e.g. “Frontend”, “Data”) and attach them to applications.
                    </EmptyState>
                ) : (
                    <ul className="grid gap-4 md:grid-cols-2">
                        {data.resumes.map((r) => {
                            const latest = r.analyses[0];
                            const used = data.applications.filter((a) => a.resumeId === r.id).length;
                            return (
                                <li key={r.id} className="card flex flex-col p-5">
                                    <div className="flex items-start gap-3">
                                        <span className="grid h-12 w-10 shrink-0 place-items-center rounded-lg border border-line bg-rose-soft text-[11px] font-semibold uppercase" aria-hidden="true">
                                            {r.fileName.split(".").pop()}
                                        </span>
                                        <div className="min-w-0 flex-1">
                                            <h3 className="truncate text-base font-semibold">{r.name}</h3>
                                            <p className="truncate text-xs text-ink-soft">{r.fileName} · {formatBytes(r.size)} · uploaded {formatDate(r.uploadedAt)}</p>
                                            <p className="mt-1 text-xs text-ink-soft">
                                                {r.analyses.length} analys{r.analyses.length === 1 ? "is" : "es"} · used in {used} application{used === 1 ? "" : "s"}
                                            </p>
                                        </div>
                                    </div>
                                    {!r.text.trim() && (
                                        <p className="mt-3 rounded-xl bg-gold-soft px-3 py-2 text-xs">
                                            ⚠️ No text yet. <button className="font-semibold underline" onClick={() => setEditingText(r)}>Paste the resume text</button> to enable analysis. (Automatic PDF/Word text extraction needs the backend, which isn&apos;t built yet.)
                                        </p>
                                    )}
                                    {latest && (
                                        <button onClick={() => setSelectedAnalysis({ resumeId: r.id, analysisId: latest.id })} className="mt-3 flex items-center gap-3 rounded-xl border border-line bg-surface-2 px-3 py-2 text-left text-xs hover:border-line">
                                            <span className="font-semibold">Latest vs {latest.jobLabel}:</span>
                                            <span className="chip bg-surface">{latest.matchScore}% match</span>
                                            <span className="chip bg-surface">ATS est. {latest.atsScore}</span>
                                        </button>
                                    )}
                                    <div className="mt-auto flex flex-wrap gap-1 pt-4">
                                        <button className="btn btn-secondary btn-sm" onClick={() => setPreview(r)}><Icon name="eye" className="h-4 w-4" /> Preview</button>
                                        <button className="btn btn-ghost btn-sm" onClick={() => download(r)}><Icon name="download" className="h-4 w-4" /> Download</button>
                                        <button className="btn btn-ghost btn-sm" onClick={() => setRenaming(r)}><Icon name="edit" className="h-4 w-4" /> Rename</button>
                                        <button className="btn btn-ghost btn-sm" onClick={() => setEditingText(r)}><Icon name="file" className="h-4 w-4" /> Text</button>
                                        <button className="btn btn-ghost btn-sm" onClick={() => { replaceTarget.current = r; replaceInput.current?.click(); }}><Icon name="refresh" className="h-4 w-4" /> Replace</button>
                                        <button className="btn btn-ghost btn-sm hover:!bg-danger/15 hover:text-danger" onClick={() => remove(r)} aria-label={`Delete ${r.name}`}><Icon name="trash" className="h-4 w-4" /></button>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </section>

            {data.resumes.length > 0 && <Analyzer onResult={(resumeId, analysisId) => setSelectedAnalysis({ resumeId, analysisId })} onNeedText={setEditingText} />}

            {shown && <AnalysisResults resume={shown.resume} analysis={shown.analysis} />}

            {data.resumes.some((r) => r.analyses.length > 0) && (
                <section className="card p-6">
                    <SectionTitle>Analysis history</SectionTitle>
                    <ul className="divide-y divide-line text-sm">
                        {data.resumes.flatMap((r) => r.analyses.map((a) => ({ r, a }))).sort((x, y) => y.a.at - x.a.at).map(({ r, a }) => (
                            <li key={a.id} className="flex flex-wrap items-center gap-3 py-2">
                                <span className="font-semibold">{r.name}</span>
                                <span className="text-ink-soft">vs {a.jobLabel}</span>
                                <span className="chip bg-rose-soft">{a.matchScore}% match</span>
                                <span className="chip bg-surface">ATS est. {a.atsScore}</span>
                                <span className="ml-auto text-xs text-ink-soft">{formatDate(a.at, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</span>
                                <button className="btn btn-secondary btn-sm" onClick={() => setSelectedAnalysis({ resumeId: r.id, analysisId: a.id })}>View</button>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {preview && <PreviewModal resume={preview} onClose={() => setPreview(null)} />}
            {renaming && <RenameModal resume={renaming} onClose={() => setRenaming(null)} />}
            {editingText && <TextModal resume={editingText} onClose={() => setEditingText(null)} />}
            <ConfirmDialog {...confirm.props} />
        </div>
    );
}

function Analyzer({ onResult, onNeedText }: { onResult: (resumeId: string, analysisId: string) => void; onNeedText: (r: Resume) => void }) {
    const { data } = useStore();
    const dispatch = useDispatch();
    const toast = useToast();
    const appsWithJd = data.applications.filter((a) => a.description.trim().length > 0);
    const [resumeId, setResumeId] = useState(data.resumes[0]?.id ?? "");
    const [source, setSource] = useState<string>(appsWithJd[0]?.id ?? "paste");
    const [jd, setJd] = useState("");
    const [error, setError] = useState("");

    const resume = data.resumes.find((r) => r.id === resumeId);

    const run = () => {
        setError("");
        if (!resume) return setError("Choose a resume.");
        if (!resume.text.trim()) {
            onNeedText(resume);
            return setError("This resume has no text yet. Paste it first.");
        }
        const app = data.applications.find((a) => a.id === source);
        const jobText = app ? app.description : jd;
        if (jobText.trim().split(/\s+/).length < 20) return setError("Paste a fuller job description (at least ~20 words).");
        const cmp = compareKeywords(resume.text, jobText);
        if (!cmp) return setError("We couldn't recognize any skills in this job description. Try pasting the full requirements section.");
        const checks = resumeStructureChecks(resume.text);
        dispatch({
            type: "resume/addAnalysis",
            id: resume.id,
            analysis: {
                jobLabel: app ? `${app.title} at ${app.company}` : "pasted job description",
                applicationId: app?.id ?? null,
                matchScore: cmp.matchScore,
                techScore: cmp.techScore,
                atsScore: scoreChecks(checks),
                matchedKeywords: cmp.matched.map((s) => s.name),
                missingKeywords: cmp.missing.map((s) => s.name),
                checks,
            },
        });
        onResult(resume.id, LATEST); // the new analysis is now first in the list
        toast("Analysis complete.");
    };

    return (
        <section className="card bg-rose-soft p-6" aria-labelledby="analyze-title">
            <h2 id="analyze-title" className="text-base font-semibold">Analyze a resume against a job</h2>
            <p className="mt-1 text-sm text-ink-soft">Runs instantly in your browser. Nothing is uploaded.</p>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
                <SelectField label="Resume" value={resumeId} onChange={(e) => setResumeId(e.target.value)}>
                    {data.resumes.map((r) => <option key={r.id} value={r.id}>{r.name}{r.text.trim() ? "" : " (needs text)"}</option>)}
                </SelectField>
                <SelectField label="Job description" value={source} onChange={(e) => setSource(e.target.value)} hint={appsWithJd.length === 0 ? "Tip: paste job descriptions into tracked applications to reuse them here." : undefined}>
                    {appsWithJd.map((a) => <option key={a.id} value={a.id}>{a.title} at {a.company}</option>)}
                    <option value="paste">Paste a job description…</option>
                </SelectField>
                {source === "paste" && (
                    <TextArea label="Paste job description" className="md:col-span-2" rows={6} value={jd} onChange={(e) => setJd(e.target.value)} placeholder="Paste the responsibilities and requirements…" />
                )}
            </div>
            {error && <p className="mt-3 text-sm font-semibold text-danger" role="alert">{error}</p>}
            <button className="btn btn-primary mt-4" onClick={run}><Icon name="target" className="h-4 w-4" /> Analyze</button>
        </section>
    );
}

function ScoreRing({ value, label, color }: { value: number; label: string; color: string }) {
    return (
        <div className="flex flex-col items-center text-center">
            <ProgressRing value={value} label={label} color={color} size={120} stroke={12}>
                <span className="font-display text-2xl font-semibold tabular-nums">{value}%</span>
            </ProgressRing>
            <p className="mt-2 text-sm font-semibold">{label}</p>
        </div>
    );
}

function AnalysisResults({ resume, analysis: a }: { resume: Resume; analysis: ResumeAnalysis }) {
    const failed = a.checks.filter((c) => !c.passed);
    const passed = a.checks.filter((c) => c.passed);
    return (
        <section className="card p-6" aria-labelledby="results-title">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="results-title" className="text-base font-semibold">Results: {resume.name} vs {a.jobLabel}</h2>
                <span className="text-xs text-ink-soft">{formatDate(a.at, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</span>
            </div>

            <div className="mt-6 grid gap-6 sm:grid-cols-3">
                <ScoreRing value={a.matchScore} label="Job keyword match" color="var(--color-rose)" />
                <ScoreRing value={a.techScore} label="Technical skill alignment" color="var(--color-sunset)" />
                <ScoreRing value={a.atsScore} label="Format & structure (ATS est.)" color="var(--color-teal)" />
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-2">
                <div>
                    <h3 className="mb-2 font-semibold">✅ Keywords you have ({a.matchedKeywords.length})</h3>
                    <div className="flex flex-wrap gap-1.5">
                        {a.matchedKeywords.length ? a.matchedKeywords.map((k) => <span key={k} className="chip bg-emerald-soft">{k}</span>) : <p className="text-sm text-ink-soft">None matched yet.</p>}
                    </div>
                </div>
                <div>
                    <h3 className="mb-2 font-semibold">🧩 Missing keywords ({a.missingKeywords.length})</h3>
                    <div className="flex flex-wrap gap-1.5">
                        {a.missingKeywords.length ? a.missingKeywords.map((k) => <span key={k} className="chip bg-rose-soft">{k}</span>) : <p className="text-sm text-ink-soft">Nothing missing. Great coverage!</p>}
                    </div>
                    {a.missingKeywords.length > 0 && (
                        <p className="mt-2 text-xs text-ink-soft">Only add skills you genuinely have. For the rest, see <Link href="/skills" className="font-semibold underline">your learning roadmap</Link>.</p>
                    )}
                </div>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-line bg-emerald-soft p-4">
                    <h3 className="mb-2 font-semibold">Strengths</h3>
                    <ul className="space-y-1 text-sm">
                        {passed.map((c) => <li key={c.id}>✓ {c.label}</li>)}
                        {a.matchScore >= 60 && <li>✓ Strong keyword overlap with this job</li>}
                        {passed.length === 0 && a.matchScore < 60 && <li className="text-ink-soft">Keep going. Fix the items on the right first.</li>}
                    </ul>
                </div>
                <div className="rounded-2xl border border-line bg-gold-soft p-4">
                    <h3 className="mb-2 font-semibold">Recommended improvements</h3>
                    <ol className="list-decimal space-y-1 pl-5 text-sm">
                        {failed.map((c) => <li key={c.id}>{c.advice}</li>)}
                        {a.missingKeywords.slice(0, 3).map((k) => <li key={k}>If you&apos;ve used <strong>{k}</strong>, mention it in a project or experience bullet.</li>)}
                        {failed.length === 0 && a.missingKeywords.length === 0 && <li>Looks great. Tailor your top bullets to this role and apply!</li>}
                    </ol>
                </div>
            </div>

            <Expandable title="ℹ️ How these scores are calculated" className="mt-6">
                <ul className="list-disc space-y-1 pl-5 text-ink-soft">
                    <li><strong>Job keyword match</strong>: we find known skills (from a dictionary of ~80 technical and soft skills, including aliases like “JS”) in the job description, then check how many also appear in your resume.</li>
                    <li><strong>Technical skill alignment</strong>: the same, counting only technical skills (no soft skills).</li>
                    <li><strong>Format & structure</strong>: 11 rule-based checks worth 100 points total: contact info, standard section headings, length, bullet points, quantified results, action verbs, pronouns and dates.</li>
                    <li>These are <strong>estimates</strong> to guide your edits. Real Applicant Tracking Systems and recruiters each work differently. No tool can guarantee how an employer will score your resume.</li>
                </ul>
                <div className="mt-3 grid gap-1 sm:grid-cols-2">
                    {a.checks.map((c) => (
                        <p key={c.id} className="text-xs">{c.passed ? "✅" : "⬜"} {c.label} <span className="text-ink-soft">({c.weight} pts)</span></p>
                    ))}
                </div>
            </Expandable>
        </section>
    );
}

function PreviewModal({ resume, onClose }: { resume: Resume; onClose: () => void }) {
    const [state, setState] = useState<{ url: string | null; status: "loading" | "ready" | "missing" }>({ url: null, status: "loading" });
    const isPdf = resume.mimeType === "application/pdf" || /\.pdf$/i.test(resume.fileName);

    useEffect(() => {
        let url: string | null = null;
        let cancelled = false;
        fileStore.get(resume.id).then(
            (blob) => {
                if (cancelled) return;
                if (!blob) return setState({ url: null, status: "missing" });
                url = URL.createObjectURL(blob);
                setState({ url, status: "ready" });
            },
            () => !cancelled && setState({ url: null, status: "missing" })
        );
        return () => {
            cancelled = true;
            if (url) URL.revokeObjectURL(url);
        };
    }, [resume.id]);

    return (
        <Modal open onClose={onClose} title={`Preview: ${resume.name}`} size="lg" accent="bg-rose-soft">
            {state.status === "loading" && <p className="text-sm text-ink-soft" role="status">Loading file…</p>}
            {state.status === "missing" && <p className="text-sm text-ink-soft">The file isn&apos;t stored in this browser. Use “Replace” to upload it again.</p>}
            {state.status === "ready" && isPdf && state.url && (
                <iframe src={state.url} title={`${resume.name} PDF preview`} className="h-[65vh] w-full rounded-xl border border-line" />
            )}
            {state.status === "ready" && !isPdf && (
                resume.text.trim() ? (
                    <pre className="max-h-[65vh] overflow-auto whitespace-pre-wrap rounded-xl bg-surface-2 p-4 font-sans text-sm">{resume.text}</pre>
                ) : (
                    <p className="text-sm text-ink-soft">Word documents can&apos;t be previewed in the browser. Download it, or paste its text to see it here.</p>
                )
            )}
        </Modal>
    );
}

function RenameModal({ resume, onClose }: { resume: Resume; onClose: () => void }) {
    const dispatch = useDispatch();
    const [name, setName] = useState(resume.name);
    const error = !name.trim() ? "Name can't be empty." : name.length > 60 ? "Keep it under 60 characters." : "";
    const save = (e: React.FormEvent) => {
        e.preventDefault();
        if (error) return;
        dispatch({ type: "resume/rename", id: resume.id, name: name.trim() });
        onClose();
    };
    return (
        <Modal open onClose={onClose} title="Rename resume" size="sm" accent="bg-rose-soft"
            footer={<><button className="btn btn-secondary" onClick={onClose}>Cancel</button><button className="btn btn-primary" form="rename-form" type="submit" disabled={!!error}>Save</button></>}>
            <form id="rename-form" onSubmit={save}>
                <TextField label="Name" value={name} onChange={(e) => setName(e.target.value)} error={error || undefined} hint="e.g. “Frontend – Fall 2026”" autoFocus />
            </form>
        </Modal>
    );
}

function TextModal({ resume, onClose }: { resume: Resume; onClose: () => void }) {
    const dispatch = useDispatch();
    const toast = useToast();
    const [text, setText] = useState(resume.text);
    return (
        <Modal open onClose={onClose} title={`Resume text: ${resume.name}`} size="lg" accent="bg-rose-soft"
            footer={<><button className="btn btn-secondary" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={() => { dispatch({ type: "resume/setText", id: resume.id, text }); toast("Resume text saved."); onClose(); }}>Save text</button></>}>
            <p className="mb-3 text-sm text-ink-soft">Open your resume, select all (Ctrl/⌘+A), copy and paste here. Keep line breaks and bullets. Analysis uses this text.</p>
            <TextArea label="Resume text" rows={16} value={text} onChange={(e) => setText(e.target.value)} />
            <p className="mt-1 text-xs text-ink-soft">{text.split(/\s+/).filter(Boolean).length} words</p>
        </Modal>
    );
}
