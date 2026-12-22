import type { Metadata } from "next";
import { JourneyView } from "@/components/JourneyView";

export const metadata: Metadata = { title: "Perjalanan" };

export default function JourneyPage() {
  return <JourneyView />;
}
