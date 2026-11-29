import type { Metadata } from "next";
import { CareerCenterView } from "@/components/views/CareerCenterView";

export const metadata: Metadata = { title: "Career Center" };

export default function Page() {
    return <CareerCenterView />;
}
