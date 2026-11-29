import type { Metadata } from "next";
import { AppShell } from "@/components/AppShell";

// The personal workspace should never be indexed by search engines.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AppLayout({ children }: { children: React.ReactNode }) {
    return <AppShell>{children}</AppShell>;
}
