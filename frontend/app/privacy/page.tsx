import type { Metadata } from "next";
import { DocPage } from "@/components/landing/DocPage";

export const metadata: Metadata = { title: "Privacy", description: "How CareerForge AI handles your data during early access.", alternates: { canonical: "/privacy" } };

export default function Page() {
    return (
        <DocPage title="Privacy" updated="November 2026">
            <p className="rounded-xl border border-gold/40 bg-gold-soft p-4 text-sm text-gold-ink">
                Draft for early access. This page describes how the current version works. It has not been reviewed by a lawyer and will be replaced by a reviewed policy before accounts and cloud features launch.
            </p>
            <h2>Where your data lives today</h2>
            <p>During early access CareerForge has <strong>no accounts and no server-side storage</strong>. Everything you enter (profile, applications, resume text, analyses, skills, practice answers, journal entries and activity) is stored in your own browser using localStorage. Uploaded resume files are stored in your browser&apos;s IndexedDB.</p>
            <ul>
                <li>Nothing you enter is sent to CareerForge or any third party.</li>
                <li>Resume analysis and interview feedback run entirely in your browser.</li>
                <li>Clearing your browser data, or using a private window, removes your data.</li>
            </ul>
            <h2>Your controls</h2>
            <ul>
                <li><strong>Export</strong>: download a JSON backup from Settings at any time.</li>
                <li><strong>Delete</strong>: remove all data, including stored resume files, from Settings.</li>
            </ul>
            <h2>What will change</h2>
            <p>Planned features (accounts, cross-device sync, an AI mentor and job discovery) will require sending some data to servers and, for AI features, to an AI provider. Before any of that happens we will publish an updated policy and ask for your consent.</p>
        </DocPage>
    );
}
