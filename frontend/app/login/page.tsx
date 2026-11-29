import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginView } from "@/components/views/AuthViews";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };

export default function Page() {
    return (
        <Suspense>
            <LoginView />
        </Suspense>
    );
}
