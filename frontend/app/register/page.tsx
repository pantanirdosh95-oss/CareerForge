import type { Metadata } from "next";
import { Suspense } from "react";
import { RegisterView } from "@/components/views/AuthViews";

export const metadata: Metadata = { title: "Create account", robots: { index: false } };

export default function Page() {
    return (
        <Suspense>
            <RegisterView />
        </Suspense>
    );
}
