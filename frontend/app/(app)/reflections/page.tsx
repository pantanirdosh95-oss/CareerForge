import type { Metadata } from "next";
import { ReflectionsView } from "@/components/views/ReflectionsView";

export const metadata: Metadata = { title: "Reflections" };

export default function Page() {
    return <ReflectionsView />;
}
