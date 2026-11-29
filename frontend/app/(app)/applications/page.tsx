import type { Metadata } from "next";
import { Suspense } from "react";
import { ApplicationsView } from "@/components/views/applications/ApplicationsView";

export const metadata: Metadata = { title: "Applications" };

export default function Page() {
    return (
        // useSearchParams (for ?new=1) needs a Suspense boundary during prerendering
        <Suspense>
            <ApplicationsView />
        </Suspense>
    );
}
