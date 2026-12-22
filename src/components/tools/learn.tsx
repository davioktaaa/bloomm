"use client";

import { useState } from "react";
import { Button, Callout, ButtonLink, TextArea } from "../ui";
import { addCard, removeCard, reviewCard, useBloom } from "@/lib/store";
import { boxCounts, dueCards, weakest } from "@/lib/learning";
import { entriesOf } from "@/lib/insights";
import { defineTool } from "./helpers";
import { formTool } from "./form";

// ---------- Learning Check ----------
export const LearningCheck = formTool({
  slug: "learning-check",
  intro:
    "Tinjauan besar atas teknik belajar (Dunlosky dkk., 2013) menilai latihan mengingat tanpa melihat catatan dan belajar yang disebar di beberapa hari sebagai teknik berguna. Menyorot dan membaca ulang dinilai kurang bermanfaat. Cek cara belajarmu sekarang, tanpa menilai.",
  fields: [
    {
      key: "methods",
      kind: "multi",
      required: true,
      label: "Cara apa yang biasa kamu pakai?",
      options: [
        "Membaca ulang catatan",
        "Menyorot teks",
        "Merangkum",
        "Mengerjakan soal latihan",
        "Menguji diri tanpa melihat catatan",
        "Menjelaskan ke orang lain",
        "Belajar mepet jadwal ujian",
        "Belajar dicicil beberapa hari",
      ],
    },
    {
      key: "time",
      kind: "chips",
      label: "Kapan biasanya kamu mulai belajar sebelum ujian?",
      options: ["Semalam sebelumnya", "2–3 hari sebelumnya", "Seminggu sebelumnya", "Lebih dari seminggu", "Berbeda-beda"],
    },
    {
      key: "block",
      kind: "multi",
      label: "Apa yang paling menghambat?",
      options: ["Sulit mulai", "Mudah teralihkan", "Materi terlalu banyak", "Cepat lupa", "Tidak tahu cara belajar efektif", "Lelah"],
    },
    { key: "note", kind: "text", label: "Catatan singkat (opsional)" },
  ],
});

// ---------- Study Planner ----------
export const StudyPlanner = formTool({
  slug: "study-planner",
  intro: "Susun rencana belajar yang disebar. Sesi pendek yang diulang lebih awet daripada satu sesi panjang (Cepeda dkk., 2006).",
  fields: [
    { key: "subject", kind: "text", required: true, label: "Mata kuliah atau topik", maxLength: 100 },
    { key: "date", kind: "date", label: "Tanggal ujian atau tenggat (opsional)" },
    {
      key: "days",
      kind: "multi",
      required: true,
      label: "Hari apa kamu mau belajar topik ini?",
      options: ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"],
    },
    { key: "minutes", kind: "chips", required: true, label: "Berapa menit tiap sesi?", options: ["15", "25", "45", "60"] },
    { key: "first", kind: "text", label: "Bagian pertama yang akan dipelajari", maxLength: 140 },
  ],
  submitLabel: "Simpan rencana",
  note: "Mulai dari rencana yang pasti kamu sanggupi. Bisa ditambah nanti.",
});

// ---------- Flashcard Create ----------
export const FlashcardCreate = defineTool(function CreateForm({ api }) {
  const { state } = useBloom();
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [pendingCards, setPendingCards] = useState<{ front: string; back: string }[]>([]);
  const added = pendingCards.flatMap((card) => [card.front, card.back]);
  const canAdd = front.trim() && back.trim();
  return (
    <div className="space-y-6">
      <p className="text-lg">Buat kartu dengan satu pertanyaan dan satu jawaban singkat. Kartu baru disimpan setelah kamu menekan Simpan.</p>
      <TextArea label="Pertanyaan (depan kartu)" value={front} onChange={setFront} rows={2} maxLength={400} />
      <TextArea label="Jawaban (belakang kartu)" value={back} onChange={setBack} rows={3} maxLength={800} />
      <div className="flex flex-wrap gap-3">
        <Button
          variant="secondary"
          disabled={!canAdd}
          onClick={() => {
            setPendingCards((cards) => [...cards, { front: front.trim(), back: back.trim() }]);
            setFront("");
            setBack("");
          }}
        >
          Tambah kartu
        </Button>
        <Button disabled={added.length === 0} onClick={() => api.submit("flashcard-create", { added: added.length / 2 }, added, () => pendingCards.forEach((card) => addCard(card.front, card.back)))}>
          Simpan {pendingCards.length} kartu
        </Button>
      </div>
      <p className="text-sm text-ink-soft">{pendingCards.length} kartu menunggu disimpan · total saat ini: {state.cards.length}.</p>
    </div>
  );
});

// ---------- Flashcard Review (Leitner) ----------
export const FlashcardReview = defineTool(function ReviewForm({ api }) {
  const { state } = useBloom();
  const [queue, setQueue] = useState<string[] | null>(null);
  const [retried, setRetried] = useState<string[]>([]);
  const [shown, setShown] = useState(false);
  const [stats, setStats] = useState({ reviewed: 0, correct: 0 });

  if (state.cards.length === 0) {
    return (
      <div className="space-y-4">
        <Callout title="Belum ada kartu">Buat beberapa kartu dulu di alat Buat kartu belajar.</Callout>
        <ButtonLink href="/tools/flashcard-create" variant="secondary">
          Buat kartu
        </ButtonLink>
      </div>
    );
  }

  if (queue === null) {
    const due = dueCards(state.cards, new Date());
    if (due.length === 0) {
      return (
        <div className="space-y-4">
          <Callout title="Tidak ada kartu jatuh tempo">Semua kartu sedang beristirahat. Kembali lagi nanti.</Callout>
          <Button onClick={() => api.submit("flashcard-review", { reviewed: 0, correct: 0 }, [])}>Selesai</Button>
        </div>
      );
    }
    return (
      <div className="space-y-5">
        <p className="text-lg">Ada {due.length} kartu untuk diulang. Coba ingat jawabannya dulu sebelum membuka.</p>
        <Button icon="play" onClick={() => setQueue(due.map((c) => c.id))}>
          Mulai
        </Button>
      </div>
    );
  }

  if (queue.length === 0) {
    return (
      <div className="space-y-5">
        <Callout title="Sesi selesai">
          Kamu mengulang {stats.reviewed} kartu, {stats.correct} diingat. Kartu yang terlewat akan muncul lagi lebih cepat.
        </Callout>
        <Button onClick={() => api.submit("flashcard-review", stats, [])}>Simpan sesi</Button>
      </div>
    );
  }

  const card = state.cards.find((c) => c.id === queue[0]);
  if (!card) {
    // kartu dihapus saat sesi: lewati
    return <Button onClick={() => setQueue(queue.slice(1))}>Lanjut</Button>;
  }

  const grade = (correct: boolean) => {
    reviewCard(card.id, correct);
    const rest = queue.slice(1);
    // salah: ulang sekali lagi di akhir sesi
    if (!correct && !retried.includes(card.id)) {
      rest.push(card.id);
      setRetried([...retried, card.id]);
    }
    setStats((s) => ({ reviewed: s.reviewed + 1, correct: s.correct + (correct ? 1 : 0) }));
    setShown(false);
    setQueue(rest);
  };

  return (
    <div className="space-y-5">
      <p className="text-sm text-ink-soft">Sisa {queue.length} kartu</p>
      <div className="rounded-3xl border-2 border-line bg-paper px-6 py-8 text-center shadow-soft">
        <p className="font-display text-xl">{card.front}</p>
        {shown && <p className="mt-5 border-t-2 border-line pt-5 text-lg">{card.back}</p>}
      </div>
      {shown ? (
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => grade(true)}>Aku ingat</Button>
          <Button variant="secondary" onClick={() => grade(false)}>
            Belum ingat
          </Button>
        </div>
      ) : (
        <Button variant="secondary" onClick={() => setShown(true)}>
          Tampilkan jawaban
        </Button>
      )}
    </div>
  );
});

// ---------- Teach the Mascot ----------
export const TeachMascot = formTool({
  slug: "teach-mascot",
  intro: "Jelaskan satu konsep dengan kata-katamu sendiri, seolah ke Kuncup yang belum tahu apa-apa. Menjelaskan membantu menemukan bagian yang belum kamu pahami (Chi dkk., 1994).",
  fields: [
    { key: "topic", kind: "text", required: true, label: "Konsep apa?", maxLength: 120 },
    { key: "explain", kind: "area", required: true, label: "Jelaskan dengan bahasamu", placeholder: "Tanpa melihat catatan dulu" },
    { key: "stuck", kind: "area", label: "Bagian mana yang sulit kamu jelaskan? (opsional)", placeholder: "Bagian itu yang perlu dibuka lagi" },
  ],
  submitLabel: "Simpan penjelasan",
});

// ---------- Learning Analytics ----------
function Analytics() {
  const { state } = useBloom();
  const counts = boxCounts(state.cards);
  const weak = weakest(state.cards, 3);
  const sessions = entriesOf(state, "flashcard-review");
  const planned = entriesOf(state, "study-planner").length;
  if (state.cards.length === 0 && sessions.length === 0 && planned === 0) {
    return <Callout title="Belum ada data">Buat kartu atau rencana belajar dulu, lalu kembali ke sini.</Callout>;
  }
  return (
    <div className="space-y-4">
      <dl className="grid gap-3 sm:grid-cols-3">
        {[
          ["Kartu", String(state.cards.length)],
          ["Sesi ulang kartu", String(sessions.length)],
          ["Rencana belajar", String(planned)],
        ].map(([k, v]) => (
          <div key={k} className="rounded-2xl border-2 border-line bg-paper px-4 py-3">
            <dt className="text-sm text-ink-soft">{k}</dt>
            <dd className="font-display text-xl font-bold">{v}</dd>
          </div>
        ))}
      </dl>
      {state.cards.length > 0 && (
        <p className="text-sm text-ink-soft">
          Kartu per kotak (1 baru, 5 kuat): {counts.map((n, i) => `${i + 1}: ${n}`).join(" · ")}
        </p>
      )}
      {weak.length > 0 && (
        <div>
          <p className="font-bold">Paling sering terlewat</p>
          <ul className="mt-2 space-y-2">
            {weak.map((c) => (
              <li key={c.id} className="flex items-start justify-between gap-3 rounded-2xl border-2 border-line bg-paper px-4 py-3">
                <span>
                  {c.front} <span className="text-sm text-ink-soft">({c.misses}×)</span>
                </span>
                <button type="button" onClick={() => removeCard(c.id)} className="text-sm underline underline-offset-4">
                  Hapus
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

const AnalyticsForm = formTool({
  slug: "learning-analytics",
  fields: [
    { key: "worked", kind: "area", label: "Cara belajar mana yang terasa paling membantu?" },
    { key: "change", kind: "area", label: "Satu hal yang mau diubah minggu depan" },
  ],
});

export const LearningAnalytics = ({ onDone, onExit }: { onDone?: () => void; onExit?: () => void }) => (
  <div className="space-y-7">
    <Analytics />
    <AnalyticsForm onDone={onDone} onExit={onExit} />
  </div>
);
