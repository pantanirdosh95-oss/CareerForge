import type { Metadata } from "next";
import { InterviewView } from "@/components/views/InterviewView";

export const metadata: Metadata = { title: "Interview Prep" };

export default function Page() {
    return <InterviewView />;
}
