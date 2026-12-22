"use client";

import { useEffect } from "react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("Bloom fatal error:", error); }, [error]);
  return <html lang="id"><body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#fbf6ec", color: "#26352b" }}><main style={{ minHeight: "100vh", display: "grid", placeContent: "center", padding: 24, textAlign: "center" }}><p style={{ letterSpacing: ".15em", fontWeight: 700 }}>PROJECT BLOOM</p><h1>Terjadi kendala</h1><p>Halaman mengalami masalah. Coba muat ulang.</p><button onClick={reset} style={{ margin: "16px auto", padding: "12px 20px", borderRadius: 999, border: 0, background: "#466b50", color: "white", cursor: "pointer" }}>Coba lagi</button></main></body></html>;
}
