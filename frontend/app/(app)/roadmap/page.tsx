import type { Metadata } from "next";
import { RoadmapView } from "@/components/views/RoadmapView";

export const metadata: Metadata = { title: "Career Roadmap" };

export default function Page() {
    return <RoadmapView />;
}
