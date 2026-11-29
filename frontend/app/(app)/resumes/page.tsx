import type { Metadata } from "next";
import { ResumesView } from "@/components/views/ResumesView";

export const metadata: Metadata = { title: "Resumes" };

export default function Page() {
    return <ResumesView />;
}
