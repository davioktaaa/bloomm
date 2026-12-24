"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { DEFAULT_MODEL } from "@/lib/ai-shared";
import { Button, Callout, TextInput } from "./ui";

type Config = { source: "user" | "server" | null; model: string; hint: string | null };
type Check = { ok: boolean; message: string; at: string };

async function post(body: object) {
  try {
    const res = await fetch("/api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return (await res.json()) as { ok: boolean; message?: string; models?: string[] };
  } catch {
    return { ok: false, message: "Network Error", models: undefined };
  }
}

export function AiSettings() {
  const [config, setConfig] = useState<Config | null>(null);
  const [key, setKey] = useState("");
  const [models, setModels] = useState<string[]>([]);
  const [check, setCheck] = useState<Check | null>(null);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(
    () => fetch("/api/ai").then((r) => r.json()).then(setConfig).catch(() => setConfig({ source: null, model: DEFAULT_MODEL, hint: null })),
    [],
  );
  useEffect(() => { void refresh(); }, [refresh]);

  const test = async () => {
    setBusy(true);
    const res = await post({ action: "test" });
    if (res.models) setModels(res.models);
    setCheck({ ok: res.ok, message: res.message ?? "Internal Server Error", at: new Date().toLocaleString("id-ID") });
    setBusy(false);
  };

  const save = async () => {
    setBusy(true);
    await post({ action: "save", key: key.trim() });
    setKey("");
    await refresh();
    await test();
  };

  if (!config) return <p role="status">Memuat…</p>;
  const connected = check?.ok === true;

  return (
    <div className="max-w-2xl space-y-6">
      <section className="rounded-[2rem] border-2 border-sky-300 bg-paper p-6" aria-labelledby="gemini">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="gemini" className="text-2xl">Google Gemini</h2>
          <p role="status" className={`rounded-full px-4 py-1.5 text-sm font-extrabold ${connected ? "bg-moss-100 text-moss-800" : "bg-blush-100 text-blush-700"}`}>
            {busy ? "Memeriksa…" : connected ? "Connected" : "Disconnected"}
          </p>
        </div>
        <p className="mt-2 text-ink-soft">
          {config.source === "user" ? `Kunci milikmu tersimpan (${config.hint}).` : config.source === "server" ? "Kunci sudah diatur oleh pemilik situs." : "Belum ada API key."}
        </p>

        <form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); void save(); }}>
          <TextInput label={config.source === "user" ? "Ganti API key" : "API key milikmu"} type="password" autoComplete="off" value={key} onChange={setKey} maxLength={256} />
          <p className="text-sm text-ink-soft">
            Disimpan 30 hari sebagai cookie HttpOnly (tidak terbaca oleh skrip halaman) dan hanya dikirim ke server BLOOM. Buat kunci di Google AI Studio. Jangan lakukan ini di perangkat bersama tanpa menghapusnya lagi.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={busy || key.trim().length < 20}>Simpan dan uji</Button>
            <Button variant="secondary" disabled={busy || !config.source} onClick={test}>Uji koneksi</Button>
            {config.source === "user" && (
              <Button variant="quiet" disabled={busy} onClick={async () => { await post({ action: "remove" }); setCheck(null); setModels([]); await refresh(); }}>Hapus kunci</Button>
            )}
          </div>
        </form>

        <label className="mt-5 block">
          <span className="mb-1 block font-bold">Model</span>
          <select
            className="min-h-12 w-full rounded-2xl border-2 border-line bg-paper px-4"
            value={config.model}
            onChange={async (e) => { await post({ action: "save", model: e.target.value }); await refresh(); setCheck(null); }}
          >
            {[...new Set([config.model, ...models])].map((m) => <option key={m}>{m}</option>)}
          </select>
          <span className="mt-1 block text-sm text-ink-soft">Daftar lengkap muncul setelah uji koneksi.</span>
        </label>

        <p className="mt-4 text-sm text-ink-soft">Terakhir diperiksa: {check?.at ?? "belum pernah"}</p>
        {check && !check.ok && <div className="mt-3"><Callout tone="care" title="Koneksi gagal">{check.message}</Callout></div>}
      </section>
      <Link href="/belajar" className="font-bold text-moss-800 underline underline-offset-4">Buat materi dengan AI</Link>
    </div>
  );
}
