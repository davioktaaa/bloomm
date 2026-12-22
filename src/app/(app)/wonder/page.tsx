import type { Metadata } from "next";
import dynamic from "next/dynamic";

const WonderView = dynamic(() => import("@/components/WonderView").then((module) => module.WonderView), {
  loading: () => <div className="animate-pulse rounded-3xl bg-moss-50 p-8" aria-label="Memuat Jelajah Keajaiban"><div className="h-8 w-56 rounded bg-moss-100"/><div className="mt-4 grid grid-cols-2 gap-3"><div className="h-32 rounded-2xl bg-moss-100"/><div className="h-32 rounded-2xl bg-moss-100"/></div></div>,
});

export const metadata: Metadata = { title: "Jelajah Keajaiban", description: "Kenali hewan, tumbuhan, bumi, antariksa, dan sains lewat fakta serta permainan." };
export default function WonderPage() { return <WonderView />; }
