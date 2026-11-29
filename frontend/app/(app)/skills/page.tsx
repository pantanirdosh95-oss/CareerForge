import type { Metadata } from "next";
import { SkillsView } from "@/components/views/SkillsView";

export const metadata: Metadata = { title: "Skills" };

export default function Page() {
    return <SkillsView />;
}
