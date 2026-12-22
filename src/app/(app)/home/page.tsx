import type { Metadata } from "next";
import { HomeView } from "@/components/HomeView";

export const metadata: Metadata = { title: "Beranda" };

export default function HomePage() {
  return <HomeView />;
}
