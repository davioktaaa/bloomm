"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui";

export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("Bloom app route error:", error); }, [error]);
  return <main id="main" className="mx-auto grid min-h-[55vh] max-w-xl content-center px-5 text-center"><span className="text-sm font-bold text-moss-700">PETUALANGAN BLOOM</span><h1 className="mt-3 text-3xl">Sepertinya ada yang tersandung</h1><p className="mt-3 text-ink-soft">Bagian ini belum bisa ditampilkan. Silakan coba lagi.</p><div className="mt-6 flex justify-center"><Button onClick={reset}>Muat ulang bagian</Button></div></main>;
}
