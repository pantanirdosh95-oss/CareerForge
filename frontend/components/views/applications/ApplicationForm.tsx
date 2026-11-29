"use client";

import { useState } from "react";
import { useStore } from "@/lib/store/StoreProvider";
import { APPLICATION_STATUSES, type Application, type ApplicationInput, type ApplicationStatus } from "@/lib/types";
import { SelectField, TextArea, TextField } from "../../ui/Field";
import { Modal } from "../../ui/Modal";

type Errors = Partial<Record<keyof ApplicationInput, string>>;

export const EMPTY_INPUT: ApplicationInput = {
    company: "", title: "", location: "", salaryMin: null, salaryMax: null, description: "", link: "",
    status: "Applied", appliedDate: "", deadline: "", followUpDate: "", resumeId: null, notes: "",
};

function todayISO() {
    const d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export function validateApplication(v: ApplicationInput): Errors {
    const e: Errors = {};
    if (!v.company.trim()) e.company = "Company is required.";
    else if (v.company.length > 100) e.company = "Keep it under 100 characters.";
    if (!v.title.trim()) e.title = "Job title is required.";
    if (v.link) {
        try {
            const u = new URL(v.link);
            if (!["http:", "https:"].includes(u.protocol)) throw new Error();
        } catch {
            e.link = "Enter a full link starting with https://";
        }
    }
    if (v.salaryMin !== null && (Number.isNaN(v.salaryMin) || v.salaryMin < 0)) e.salaryMin = "Must be 0 or more.";
    if (v.salaryMax !== null && (Number.isNaN(v.salaryMax) || v.salaryMax < 0)) e.salaryMax = "Must be 0 or more.";
    if (v.salaryMin !== null && v.salaryMax !== null && v.salaryMin > v.salaryMax) e.salaryMax = "Max should be at least the min.";
    if (v.appliedDate && v.followUpDate && v.followUpDate < v.appliedDate) e.followUpDate = "Follow-up should be after the applied date.";
    return e;
}

export function ApplicationForm({
    open, initial, onClose, onSave, prefill,
}: {
    open: boolean;
    initial: Application | null;
    prefill?: { company: string; title: string };
    onClose: () => void;
    onSave: (input: ApplicationInput) => void;
}) {
    const { data } = useStore();
    const [v, setV] = useState<ApplicationInput>(() => (initial ? toInput(initial) : { ...EMPTY_INPUT, company: prefill?.company ?? "", title: prefill?.title ?? "" }));
    const [errors, setErrors] = useState<Errors>({});

    const set = <K extends keyof ApplicationInput>(k: K, value: ApplicationInput[K]) => {
        setV((x) => ({ ...x, [k]: value }));
        if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
    };
    const num = (s: string) => (s === "" ? null : Number(s));

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const errs = validateApplication(v);
        setErrors(errs);
        if (Object.keys(errs).length) return;
        onSave({
            ...v,
            company: v.company.trim(),
            title: v.title.trim(),
            location: v.location.trim(),
            // Submitted applications get today's date if the user left it blank
            appliedDate: v.status !== "Draft" && !v.appliedDate ? todayISO() : v.appliedDate,
        });
    };

    return (
        <Modal
            open={open}
            onClose={onClose}
            title={initial ? `Edit ${initial.company}` : "Add an application"}
            size="lg"
            accent="bg-sky-soft"
            footer={
                <>
                    <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
                    <button type="submit" form="application-form" className="btn btn-primary">{initial ? "Save changes" : "Add application"}</button>
                </>
            }
        >
            <form id="application-form" onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
                <TextField label="Company" required value={v.company} onChange={(e) => set("company", e.target.value)} error={errors.company} autoFocus />
                <TextField label="Job title" required value={v.title} onChange={(e) => set("title", e.target.value)} error={errors.title} placeholder="e.g. Software Engineering Intern" />
                <SelectField label="Status" value={v.status} onChange={(e) => set("status", e.target.value as ApplicationStatus)}>
                    {APPLICATION_STATUSES.map((s) => <option key={s}>{s}</option>)}
                </SelectField>
                <TextField label="Location" value={v.location} onChange={(e) => set("location", e.target.value)} placeholder="City, Remote, Hybrid…" />
                <TextField label="Salary min (USD)" type="number" min={0} inputMode="numeric" value={v.salaryMin ?? ""} onChange={(e) => set("salaryMin", num(e.target.value))} error={errors.salaryMin} hint="Yearly or hourly. Just be consistent." />
                <TextField label="Salary max (USD)" type="number" min={0} inputMode="numeric" value={v.salaryMax ?? ""} onChange={(e) => set("salaryMax", num(e.target.value))} error={errors.salaryMax} />
                <TextField label="Application link" type="url" className="sm:col-span-2" value={v.link} onChange={(e) => set("link", e.target.value)} error={errors.link} placeholder="https://…" />
                <TextField label="Applied on" type="date" value={v.appliedDate} onChange={(e) => set("appliedDate", e.target.value)} hint={v.status !== "Draft" ? "Defaults to today if left blank" : undefined} />
                <TextField label="Application deadline" type="date" value={v.deadline} onChange={(e) => set("deadline", e.target.value)} hint="Drafts with a deadline show up in reminders" />
                <TextField label="Follow-up reminder" type="date" value={v.followUpDate} onChange={(e) => set("followUpDate", e.target.value)} error={errors.followUpDate} hint="Shown on your dashboard when it's near" />
                <SelectField label="Resume used" value={v.resumeId ?? ""} onChange={(e) => set("resumeId", e.target.value || null)} hint={data.resumes.length === 0 ? "Upload resumes on the Resumes page" : undefined}>
                    <option value="">None</option>
                    {data.resumes.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </SelectField>
                <TextArea label="Job description" className="sm:col-span-2" rows={5} value={v.description} onChange={(e) => set("description", e.target.value)} hint="Paste it here. Postings disappear, and you can analyze your resume against it." />
                <TextArea label="Notes" className="sm:col-span-2" rows={3} value={v.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Recruiter name, referral, interview prep notes…" />
            </form>
        </Modal>
    );
}

export function toInput(a: Application): ApplicationInput {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, createdAt, updatedAt, statusHistory, ...rest } = a;
    return rest;
}
