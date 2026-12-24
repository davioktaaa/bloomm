"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { generatedSchema, topicSchema } from "@/lib/ai-shared";
import { AI_LESSON_KEY, parseAiLessons, toLesson } from "@/lib/lessons";
import { checkTextSafety } from "@/lib/safety";
import { uid } from "@/lib/util";
import { useStored } from "@/lib/useStored";
import { LessonPlayer } from "./LessonPlayer";
import { SafetyCard } from "./SafetyCard";
import { Button, ButtonLink, Callout, Chip, TextInput } from "./ui";

const IDEAS = ["Cara kerja memori", "Lubang hitam", "Dasar-dasar investasi", "Sejarah internet", "Kenapa kita bermimpi", "Cara kerja vaksin"];
const LEVELS = ["pemula", "menengah", "lanjut"] as const;

export function AiLessonMaker() {
  const router = useRouter();
  const [saved, setSaved] = useStored(AI_LESSON_KEY, parseAiLessons);
  const [topic, setTopic] = useState("");
  const [level, setLevel] = useState<(typeof LEVELS)[number]>("pemula");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [risk, setRisk] = useState(false);

  const create = async () => {
    setError(null);
    if (checkTextSafety([topic]).status === "review") return setRisk(true);
    setBusy(true);
    try {
      const res = await fetch("/api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "lesson", topic, level }) });
      const data = await res.json();
      if (data.risk) return setRisk(true);
      const lesson = generatedSchema.safeParse(data.lesson);
      if (!lesson.success) return setError(data.message ?? "Materi gagal dibuat. Coba lagi.");
      const id = `ai-${uid()}`;
      setSaved((all) => [{ id, ...lesson.data }, ...all].slice(0, 30));
      router.push(`/belajar/ai?id=${id}`);
    } catch {
      setError("Network Error. Periksa koneksimu.");
    } finally {
      setBusy(false);
    }
  };

  if (risk) return <SafetyCard onContinue={() => { setRisk(false); setTopic(""); }} />;

  return (
    <section aria-labelledby="buat-materi" className="mb-10 rounded-[2rem] border-2 border-sky-300 bg-sky-100 p-6 sm:p-8">
      <h2 id="buat-materi" className="text-2xl">Mau tahu tentang apa?</h2>
      <form className="mt-3 space-y-4" onSubmit={(e) => { e.preventDefault(); void create(); }}>
        <TextInput label="Topik" value={topic} onChange={setTopic} maxLength={120} placeholder="Misalnya: kenapa langit malam gelap" />
        <div className="flex flex-wrap gap-2">
          {IDEAS.map((idea) => <Chip key={idea} selected={topic === idea} onClick={() => setTopic(idea)}>{idea}</Chip>)}
        </div>
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className="mb-1 font-bold">Tingkat</legend>
          {LEVELS.map((l) => <Chip key={l} selected={level === l} onClick={() => setLevel(l)}>{l}</Chip>)}
        </fieldset>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={busy || !topicSchema.safeParse(topic).success}>{busy ? "AI sedang menulis…" : "Buat materi"}</Button>
          <Link href="/ai" className="font-bold text-sky-700 underline underline-offset-4">Pengaturan AI</Link>
        </div>
        {busy && <div className="h-2 overflow-hidden rounded-full bg-paper"><div className="shimmer h-full w-1/3 rounded-full bg-sky-500" /></div>}
      </form>
      <p className="mt-3 text-sm text-ink-soft">Topikmu dikirim ke Google Gemini. Jangan tulis hal pribadi. Hasil AI bisa salah, cek ulang hal penting.</p>
      {error && <div className="mt-3" role="alert"><Callout tone="care" title="Belum berhasil">{error}</Callout></div>}
      {saved.length > 0 && (
        <ul className="mt-5 space-y-2" aria-label="Materi buatan AI">
          {saved.map((l) => (
            <li key={l.id} className="flex items-center gap-2 rounded-2xl bg-paper px-4 py-2">
              <Link href={`/belajar/ai?id=${l.id}`} className="min-h-11 flex-1 content-center font-bold">{l.emoji} {l.title}</Link>
              <button type="button" className="min-h-11 px-2 text-sm font-bold text-blush-700" aria-label={`Hapus ${l.title}`} onClick={() => setSaved((all) => all.filter((x) => x.id !== l.id))}>Hapus</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function AiLessonPage() {
  const id = useSearchParams().get("id");
  const [saved, , ready] = useStored(AI_LESSON_KEY, parseAiLessons);
  const found = saved.find((l) => l.id === id);
  if (found) return <LessonPlayer key={found.id} lesson={toLesson(found)} />;
  if (!ready) return <p role="status">Memuat…</p>;
  return (
    <div className="space-y-4">
      <h1 className="text-3xl">Materi tidak ditemukan</h1>
      <p>Materi buatan AI hanya tersimpan di perangkat tempat ia dibuat.</p>
      <ButtonLink href="/belajar">Ke Pelajaran</ButtonLink>
    </div>
  );
}
