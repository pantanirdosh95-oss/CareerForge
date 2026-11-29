import type { Metadata } from "next";
import { Suspense } from "react";
import { ForgotPasswordView } from "@/components/views/AuthViews";

export const metadata: Metadata = { title: "Reset password", robots: { index: false } };

export default function Page() {
    return (
        <Suspense>
            <ForgotPasswordView />
        </Suspense>
    );
}
