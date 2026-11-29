import type { Metadata } from "next";
import { Suspense } from "react";
import { VerifyEmailView } from "@/components/views/AuthViews";

export const metadata: Metadata = { title: "Verify email", robots: { index: false } };

export default function Page() {
    return (
        <Suspense>
            <VerifyEmailView />
        </Suspense>
    );
}
