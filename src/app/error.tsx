"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("Bloom application error:", error); }, [error]);
  return <main id="main" className="mx-auto grid min-h-[65vh] max-w-xl content-center px-5 text-center"><p className="text-sm font-bold uppercase tracking-widest text-moss-700">Ada kendala</p><h1 className="mt-3 text-3xl">Halaman ini perlu dimuat ulang</h1><p className="mt-3 text-ink-soft">Perubahanmu yang sudah tersimpan tetap aman. Coba muat bagian ini kembali.</p><div className="mt-6 flex justify-center"><Button onClick={reset}>Coba lagi</Button></div></main>;
}
