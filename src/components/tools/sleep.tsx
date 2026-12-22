"use client";

import { useEffect, useState } from "react";
import { Button, Callout, Chip, ChipGroup } from "../ui";
import { useBloom } from "@/lib/store";
import { sleepStats } from "@/lib/insights";
import { defineTool } from "./helpers";
import { formTool } from "./form";

const hm = (min: number) => `${Math.floor(min / 60)} jam ${Math.round(min % 60)} menit`;

// ---------- Sleep Diary ----------
export const SleepDiary = formTool({
  slug: "sleep-diary",
  intro: "Catat tidur semalam. Perkiraan kasar sudah cukup, tidak ada angka yang benar atau salah.",
  fields: [
    { key: "bed", kind: "time", label: "Kira-kira jam berapa kamu mulai tidur?", required: true },
    { key: "wake", kind: "time", label: "Jam berapa kamu bangun?", required: true },
    {
      key: "latency",
      kind: "chips",
      label: "Butuh waktu berapa lama sampai tertidur?",
      options: ["Kurang dari 15 menit", "15–30 menit", "30–60 menit", "Lebih dari 1 jam", "Tidak tahu"],
    },
    { key: "wakeups", kind: "chips", label: "Terbangun di tengah malam?", options: ["Tidak", "1 kali", "2 kali atau lebih"] },
    {
      key: "quality",
      kind: "scale",
      label: "Bagaimana rasanya tidurmu?",
      labels: ["Sangat buruk", "Kurang baik", "Biasa", "Cukup baik", "Segar"],
    },
    { key: "note", kind: "text", label: "Catatan singkat (opsional)", placeholder: "Misalnya: banyak pikiran, kamar panas" },
  ],
  note: "Tujuannya melihat pola, bukan menilai dirimu.",
});

// ---------- Caffeine & Night Habit ----------
export const CaffeineLog = formTool({
  slug: "caffeine-log",
  intro: "Lihat apa yang kamu konsumsi dan lakukan menjelang malam.",
  fields: [
    {
      key: "drinks",
      kind: "multi",
      label: "Hari ini kamu minum atau makan apa yang mengandung kafein?",
      options: ["Kopi", "Teh", "Minuman energi", "Soda", "Cokelat", "Tidak ada"],
    },
    { key: "last", kind: "time", label: "Kira-kira jam berapa kafein terakhirmu?" },
    {
      key: "evening",
      kind: "multi",
      label: "Apa yang kamu lakukan satu jam sebelum tidur?",
      options: ["Main ponsel", "Nonton atau game", "Makan besar", "Olahraga berat", "Belajar atau kerja", "Hal tenang", "Mandi air hangat"],
    },
  ],
  note: "Kafein bisa bertahan di tubuh beberapa jam. Kalau mau mencoba, geser satu minuman ke lebih awal, tidak perlu berhenti total.",
});

// ---------- Night Routine Builder ----------
export const SleepRoutine = formTool({
  slug: "sleep-routine",
  intro: "Pilih satu sampai tiga langkah kecil untuk malam ini. Lebih sedikit lebih mudah dijalankan.",
  fields: [
    {
      key: "steps",
      kind: "multi",
      max: 3,
      required: true,
      label: "Langkah apa yang terasa paling masuk akal?",
      options: [
        "Redupkan lampu",
        "Simpan ponsel jauh dari kasur",
        "Mandi air hangat",
        "Menulis isi pikiran",
        "Peregangan ringan",
        "Baca sesuatu yang ringan",
        "Siapkan tas untuk besok",
        "Minum air putih",
      ],
    },
    { key: "target", kind: "time", label: "Mulai rutinitas jam berapa? (opsional)" },
  ],
  submitLabel: "Simpan rutinitas",
});

// ---------- Mind Unload ----------
export const MindUnload = formTool({
  slug: "mind-unload",
  intro: "Tuangkan isi kepala ke sini supaya tidak perlu kamu pegang sendirian malam ini.",
  fields: [
    { key: "thoughts", kind: "area", label: "Apa yang sedang berputar di kepalamu?", placeholder: "Tulis apa adanya, tidak perlu rapi" },
    { key: "tomorrow", kind: "area", label: "Satu hal kecil yang bisa kamu lakukan besok (opsional)", placeholder: "Cukup satu langkah" },
    {
      key: "later",
      kind: "chips",
      label: "Bisa ditunda sampai besok?",
      options: ["Ya, tunggu besok", "Sebagian", "Masih terasa mendesak"],
    },
  ],
  care: "Kalau pikiranmu terasa terlalu berat atau menakutkan, ceritakan ke orang yang kamu percaya atau tenaga profesional. Kamu tidak harus menanggungnya sendirian.",
});

// ---------- Relaxation (napas 4-6, 3 menit) ----------
const RELAX_MS = 180_000;
const CYCLE_MS = 10_000;
const FEEL = ["Sama saja", "Sedikit lebih tenang", "Jauh lebih tenang"];

export const Relaxation = defineTool(function RelaxationForm({ api }) {
  const [phase, setPhase] = useState<"ready" | "running" | "after">("ready");
  const [start, setStart] = useState(0);
  const [now, setNow] = useState(0);
  const [feel, setFeel] = useState<string | null>(null);

  useEffect(() => {
    if (phase !== "running") return;
    const id = setInterval(() => {
      const n = Date.now();
      setNow(n);
      if (n - start >= RELAX_MS) setPhase("after");
    }, 250);
    return () => clearInterval(id);
  }, [phase, start]);

  if (phase === "ready") {
    return (
      <div className="space-y-5">
        <p className="text-lg">
          Tiga menit napas pelan: tarik napas 4 hitungan, hembuskan 6 hitungan. Kalau terasa tidak nyaman atau pusing,
          berhenti dan bernapaslah seperti biasa.
        </p>
        <Button
          icon="play"
          onClick={() => {
            const n = Date.now();
            setStart(n);
            setNow(n);
            setPhase("running");
          }}
        >
          Mulai 3 menit
        </Button>
      </div>
    );
  }

  if (phase === "running") {
    const elapsed = Math.min(RELAX_MS, now - start);
    const inCycle = elapsed % CYCLE_MS;
    const cue = inCycle < 4000 ? "Tarik napas… 4 hitungan" : "Hembuskan perlahan… 6 hitungan";
    const left = Math.ceil((RELAX_MS - elapsed) / 1000);
    return (
      <div className="space-y-6 text-center">
        <div className="mx-auto grid size-52 place-items-center">
          <div className="breathe grid size-52 place-items-center rounded-full border-2 border-dusk-300 bg-dusk-100">
            <span className="font-display text-4xl font-bold tabular-nums text-dusk-700">
              {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
            </span>
          </div>
        </div>
        <p className="text-lg" aria-live="polite">{cue}</p>
        <Button variant="secondary" onClick={() => setPhase("after")}>
          Selesai lebih awal
        </Button>
      </div>
    );
  }

  const seconds = Math.round(Math.min(RELAX_MS, now - start) / 1000);
  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        api.submit("relaxation", { seconds, feel }, []);
      }}
    >
      <ChipGroup label="Sekarang badan dan pikiranmu terasa bagaimana?">
        {FEEL.map((f) => (
          <Chip key={f} selected={feel === f} onClick={() => setFeel(feel === f ? null : f)}>
            {f}
          </Chip>
        ))}
      </ChipGroup>
      <Button type="submit" disabled={!feel}>
        Simpan catatan
      </Button>
    </form>
  );
});

// ---------- Sleep Education (kebersihan tidur umum) ----------
const EDU = [
  { t: "Jam bangun yang kurang lebih sama", d: "Tubuh punya jam biologis. Bangun di jam yang mirip setiap hari, termasuk akhir pekan, membantu jam itu stabil." },
  { t: "Kafein punya waktu paruh panjang", d: "Kopi sore bisa masih terasa saat malam. Menggeser minuman kafein ke lebih awal sering sudah cukup." },
  { t: "Cahaya terang malam hari", d: "Lampu dan layar yang terang di malam hari bisa membuat tubuh merasa hari belum selesai. Meredupkan lampu menjelang tidur membantu." },
  { t: "Kamar yang gelap, sejuk, dan tenang", d: "Lingkungan tidur yang nyaman lebih mudah dicapai daripada memaksa diri tertidur." },
  { t: "Belum mengantuk? Jangan dipaksa", d: "Memaksa tidur sering membuat tegang. Melakukan hal tenang dulu (membaca ringan, peregangan) lalu kembali ke kasur saat mengantuk bisa membantu." },
  { t: "Kasur untuk tidur", d: "Usahakan kasur tidak jadi tempat belajar atau kerja, supaya otak mengaitkan kasur dengan istirahat." },
];

export const SleepEdu = defineTool(function SleepEduForm({ api }) {
  return (
    <div className="space-y-6">
      <p className="text-lg">Enam kebiasaan umum yang didukung bukti untuk tidur yang lebih nyaman. Ini bukan pengobatan.</p>
      <ul className="space-y-3">
        {EDU.map((e) => (
          <li key={e.t} className="rounded-2xl border-2 border-line bg-paper px-5 py-4">
            <p className="font-bold">{e.t}</p>
            <p className="text-[0.97rem] text-ink-soft">{e.d}</p>
          </li>
        ))}
      </ul>
      <Callout tone="care" title="Kapan sebaiknya bertemu dokter">
        Kalau sulit tidur terjadi tiga malam atau lebih per minggu selama lebih dari tiga bulan, atau membuat kamu sangat
        terganggu di siang hari, periksakan ke dokter. Terapi perilaku kognitif untuk insomnia (CBT-I) adalah pilihan
        pertama yang dianjurkan dan sebaiknya dijalankan bersama tenaga profesional. Aplikasi ini tidak mengobati
        gangguan tidur.
      </Callout>
      <Button onClick={() => api.submit("sleep-edu", { read: true }, [])}>Sudah kubaca</Button>
    </div>
  );
});

// ---------- Sleep Review ----------
function Stats() {
  const { state } = useBloom();
  const st = sleepStats(state.entries);
  if (st.nights < 3) {
    return (
      <Callout title="Catat dulu beberapa malam">
        Ringkasan baru bermakna setelah minimal 3 catatan tidur. Sekarang baru ada {st.nights}.
      </Callout>
    );
  }
  return (
    <dl className="grid gap-3 sm:grid-cols-3">
      {[
        ["Catatan tidur", String(st.nights)],
        ["Rata-rata durasi", st.avgMin ? hm(st.avgMin) : "–"],
        ["Rata-rata kualitas", st.avgQuality ? `${st.avgQuality.toFixed(1)} / 5` : "–"],
      ].map(([k, v]) => (
        <div key={k} className="rounded-2xl border-2 border-line bg-paper px-4 py-3">
          <dt className="text-sm text-ink-soft">{k}</dt>
          <dd className="font-display text-xl font-bold">{v}</dd>
        </div>
      ))}
      {st.bedSpreadMin !== null && (
        <p className="text-sm text-ink-soft sm:col-span-3">
          Jam mulai tidurmu bervariasi sekitar {hm(st.bedSpreadMin)} antar malam. Jam yang lebih teratur biasanya
          membantu.
        </p>
      )}
    </dl>
  );
}

const ReviewForm = formTool({
  slug: "sleep-review",
  fields: [
    { key: "helped", kind: "area", label: "Apa yang tampaknya membantu tidurmu?", placeholder: "Misalnya: lampu redup, tanpa kopi sore" },
    { key: "change", kind: "area", label: "Satu hal kecil yang mau dicoba minggu depan", placeholder: "Cukup satu" },
  ],
});

export const SleepReview = ({ onDone, onExit }: { onDone?: () => void; onExit?: () => void }) => (
  <div className="space-y-7">
    <Stats />
    <ReviewForm onDone={onDone} onExit={onExit} />
  </div>
);
