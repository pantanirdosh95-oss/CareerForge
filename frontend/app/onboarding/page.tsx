import type { Metadata } from "next";
import { Suspense } from "react";
import { OnboardingView } from "@/components/views/OnboardingView";

export const metadata: Metadata = { title: "Get started", robots: { index: false } };

export default function Page() {
    return (
        <Suspense>
            <OnboardingView />
        </Suspense>
    );
}
