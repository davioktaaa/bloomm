import type { Metadata } from "next";
import { PsikotesView } from "@/components/PsikotesView";

export const metadata: Metadata = { title: "Psikotes & Tes IQ" };

export default function Page() {
  return <PsikotesView />;
}
