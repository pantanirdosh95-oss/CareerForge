import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordView } from "@/components/views/AuthViews";

export const metadata: Metadata = { title: "New password", robots: { index: false } };

export default function Page() {
    return (
        <Suspense>
            <ResetPasswordView />
        </Suspense>
    );
}
