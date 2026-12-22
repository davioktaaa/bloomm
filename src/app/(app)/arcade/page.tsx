import type { Metadata } from "next";
import dynamic from "next/dynamic";

const ArcadeView = dynamic(() => import("@/components/ArcadeView").then((module) => module.ArcadeView), {
  loading: () => <div className="animate-pulse rounded-3xl bg-moss-50 p-8" aria-label="Memuat permainan"><div className="h-8 w-48 rounded bg-moss-100"/><div className="mt-4 h-32 rounded-2xl bg-moss-100"/></div>,
});

export const metadata: Metadata = { title: "Permainan BLOOM", description: "Permainan ringan untuk melatih fokus, refleks, dan logika." };
export default function ArcadePage() { return <ArcadeView />; }
