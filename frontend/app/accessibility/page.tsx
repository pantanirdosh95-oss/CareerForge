import type { Metadata } from "next";
import { DocPage } from "@/components/landing/DocPage";

export const metadata: Metadata = { title: "Accessibility", description: "Accessibility features and known limitations of CareerForge AI.", alternates: { canonical: "/accessibility" } };

export default function Page() {
    return (
        <DocPage title="Accessibility" updated="November 2026">
            <p>We want CareerForge to work for everyone. Here is what the current version supports and what we know still needs work.</p>
            <h2>What&apos;s supported</h2>
            <ul>
                <li>Full keyboard navigation, visible focus indicators and a skip-to-content link.</li>
                <li>Dialogs built on the native dialog element (focus is trapped and restored; Escape closes).</li>
                <li>Statuses are always shown with text and a symbol, never color alone.</li>
                <li>Charts have text labels, keyboard-focusable tooltips and a table view.</li>
                <li>Light and dark themes, and a reduce-motion option that also follows your system setting.</li>
                <li>Form errors are announced and linked to their fields.</li>
            </ul>
            <h2>Known limitations</h2>
            <ul>
                <li>Kanban drag-and-drop is mouse/touch only; use each card&apos;s status menu with a keyboard instead.</li>
                <li>We have not yet completed a formal audit or testing with a full range of assistive technologies.</li>
            </ul>
            <p>We don&apos;t claim conformance with any specific standard until a formal audit is done.</p>
        </DocPage>
    );
}
