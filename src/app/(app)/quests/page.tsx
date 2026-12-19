import type { Metadata } from "next";
import { QuestsView } from "@/components/QuestsView";

export const metadata: Metadata = { title: "Misi" };

export default function QuestsPage() {
  return <QuestsView />;
}
