import type { Metadata } from "next";
import { LandingView } from "@/components/landing/LandingView";

export const metadata: Metadata = {
    title: { absolute: "CareerForge: come in as stone, leave as a sword" },
    description:
        "A free career workspace for university students: personal roadmap, synced application tracker, resume analysis, skill-gap planning and interview practice.",
    alternates: { canonical: "/" },
};

export default function Home() {
    return <LandingView />;
}
