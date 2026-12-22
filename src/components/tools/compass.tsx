"use client";

import { formTool } from "./form";

const AREAS = ["Kuliah", "Karier", "Hubungan", "Diri sendiri", "Keuangan", "Kesehatan"];

// ---------- Life Check ----------
export const LifeCheck = formTool({
  slug: "life-check",
  intro: "Berhenti sebentar dan lihat posisimu sekarang. Tidak ada jawaban yang salah, dan tidak harus punya rencana besar.",
  fields: [
    {
      key: "clarity",
      kind: "scale",
      required: true,
      label: "Seberapa jelas arah hidupmu saat ini?",
      labels: ["Sangat buram", "Agak buram", "Campur aduk", "Cukup jelas", "Jelas"],
    },
    { key: "blurry", kind: "multi", label: "Bagian mana yang paling terasa buram?", options: AREAS },
    { key: "wish", kind: "area", label: "Satu hal yang ingin lebih jelas dalam beberapa bulan ke depan (opsional)" },
  ],
});

// ---------- Values Explorer ----------
export const ValuesExplorer = formTool({
  slug: "values-explorer",
  intro: "Nilai adalah arah yang ingin kamu tuju, bukan target yang bisa dicentang (Hayes dkk., 2006). Pilih yang paling terasa milikmu.",
  fields: [
    {
      key: "values",
      kind: "multi",
      max: 3,
      required: true,
      label: "Nilai mana yang paling penting bagimu?",
      options: [
        "Kejujuran",
        "Keluarga",
        "Belajar",
        "Kebebasan",
        "Kreativitas",
        "Kebaikan",
        "Ketenangan",
        "Prestasi",
        "Petualangan",
        "Kebersamaan",
        "Tanggung jawab",
        "Kesehatan",
      ],
    },
    { key: "moment", kind: "area", label: "Kapan terakhir kamu merasa hidup sesuai nilai itu?", placeholder: "Ceritakan singkat" },
    { key: "action", kind: "text", label: "Satu tindakan kecil minggu ini yang sejalan dengan nilai itu (opsional)", maxLength: 140 },
  ],
});

// ---------- Interest & Strength ----------
export const InterestStrength = formTool({
  slug: "interest-strength",
  intro: "Minat dan kekuatan sering terlihat dari hal yang membuat kamu lupa waktu.",
  fields: [
    {
      key: "interests",
      kind: "multi",
      max: 4,
      label: "Hal apa yang bikin kamu penasaran?",
      options: ["Teknologi", "Seni dan desain", "Menulis", "Musik", "Orang dan komunitas", "Sains", "Bisnis", "Alam", "Olahraga", "Game", "Mengajar", "Membangun sesuatu"],
    },
    {
      key: "strengths",
      kind: "multi",
      max: 4,
      label: "Apa yang biasanya orang lain minta bantuanmu?",
      options: ["Mendengarkan", "Menjelaskan", "Merapikan", "Menyelesaikan masalah", "Menghibur", "Merencanakan", "Menggambar atau mendesain", "Memimpin", "Meneliti", "Menulis"],
    },
    { key: "flow", kind: "area", label: "Kegiatan apa yang membuatmu lupa waktu?", placeholder: "Boleh sebut lebih dari satu" },
  ],
});

// ---------- Overthinking Decoder ----------
export const OverthinkingDecoder = formTool({
  slug: "overthinking-decoder",
  intro: "Pikiran yang berputar terasa nyata, tapi tidak semuanya perlu diselesaikan malam ini. Mari urai satu per satu.",
  fields: [
    { key: "thought", kind: "area", required: true, label: "Apa yang sedang berputar?", placeholder: "Tulis apa adanya" },
    {
      key: "type",
      kind: "chips",
      label: "Pikiran ini lebih mirip yang mana?",
      options: ["Mengulang kejadian lalu", "Mencemaskan hal yang akan datang", "Menebak pikiran orang lain", "Membayangkan skenario terburuk", "Lainnya"],
    },
    { key: "control", kind: "chips", label: "Seberapa bisa kamu kendalikan?", options: ["Bisa", "Sebagian", "Tidak bisa"] },
    { key: "step", kind: "text", label: "Satu langkah kecil untuk bagian yang bisa kamu kendalikan (opsional)", maxLength: 160 },
  ],
  care: "Kalau pikiranmu terasa terlalu berat atau terus menghantui, bicarakan dengan orang yang kamu percaya atau tenaga profesional.",
});

// ---------- Decision Room ----------
export const DecisionRoom = formTool({
  slug: "decision-room",
  intro: "Pecah keputusan jadi bagian-bagian kecil, lalu cari cara mengujinya sebelum memutuskan.",
  fields: [
    { key: "decision", kind: "text", required: true, label: "Keputusan apa yang sedang kamu hadapi?", maxLength: 160 },
    { key: "options", kind: "area", required: true, label: "Pilihan yang kamu lihat sekarang", placeholder: "Satu pilihan per baris" },
    {
      key: "criteria",
      kind: "multi",
      max: 3,
      label: "Apa yang paling kamu pertimbangkan?",
      options: ["Minat", "Uang", "Waktu", "Orang yang terdampak", "Peluang belajar", "Kesehatan", "Risiko", "Nilai pribadi"],
    },
    { key: "reversible", kind: "chips", label: "Seberapa mudah keputusan ini dibatalkan?", options: ["Mudah", "Agak sulit", "Sulit sekali"] },
    { key: "test", kind: "text", label: "Percobaan kecil untuk mengetahui lebih banyak (opsional)", maxLength: 160 },
  ],
});

// ---------- Small Wins ----------
export const SmallWins = formTool({
  slug: "small-wins",
  intro: "Kemenangan kecil juga hitungan. Catat satu hal yang berhasil, sekecil apa pun.",
  fields: [
    { key: "win", kind: "area", required: true, label: "Apa yang berhasil kamu lakukan hari ini?", placeholder: "Misalnya: membalas pesan yang kutunda" },
    {
      key: "helped",
      kind: "multi",
      label: "Apa yang membantu?",
      options: ["Mulai dari kecil", "Ada yang menemani", "Waktu yang pas", "Istirahat dulu", "Rencana jelas", "Entah, kebetulan"],
    },
  ],
  submitLabel: "Simpan kemenangan",
});

// ---------- Future Self ----------
export const FutureSelf = formTool({
  slug: "future-self",
  intro: "Membayangkan dirimu di masa depan membantu keputusan hari ini terasa lebih terhubung (Hershfield dkk., 2011).",
  fields: [
    { key: "message", kind: "area", required: true, label: "Tulis pesan singkat dari dirimu lima tahun lagi", placeholder: "Apa yang ingin dia katakan padamu?" },
    { key: "start", kind: "text", label: "Satu hal yang dia ingin kamu mulai hari ini (opsional)", maxLength: 160 },
  ],
  submitLabel: "Simpan pesan",
});

// ---------- Goal Map ----------
export const GoalMap = formTool({
  slug: "goal-map",
  intro: "Pecah satu tujuan jadi langkah kecil. Tujuan yang jelas dengan rencana kecil lebih mudah dijalani (Locke & Latham, 2002).",
  fields: [
    { key: "goal", kind: "text", required: true, label: "Tujuanmu", maxLength: 160 },
    { key: "why", kind: "area", label: "Kenapa ini penting bagimu? (opsional)" },
    { key: "first", kind: "area", required: true, label: "Tiga langkah pertama yang kecil", placeholder: "Satu langkah per baris" },
    { key: "date", kind: "date", label: "Target waktu (opsional)" },
    { key: "obstacle", kind: "text", label: "Hambatan yang mungkin muncul (opsional)", maxLength: 160 },
  ],
  submitLabel: "Simpan peta",
});

// ---------- Emotional Journal ----------
export const EmotionalJournal = formTool({
  slug: "emotional-journal",
  intro: "Memberi nama pada perasaan sering membuatnya lebih mudah dihadapi (Lieberman dkk., 2007).",
  fields: [
    {
      key: "emotions",
      kind: "multi",
      required: true,
      label: "Apa yang kamu rasakan sekarang?",
      options: ["Sedih", "Cemas", "Marah", "Kecewa", "Lelah", "Bingung", "Malu", "Kesepian", "Lega", "Senang", "Tenang", "Bersyukur"],
    },
    { key: "intensity", kind: "scale", label: "Seberapa kuat?", labels: ["Tipis", "Ringan", "Sedang", "Kuat", "Sangat kuat"] },
    { key: "situation", kind: "area", label: "Apa yang terjadi? (opsional)" },
    {
      key: "need",
      kind: "chips",
      label: "Apa yang kamu butuhkan sekarang?",
      options: ["Istirahat", "Bicara dengan seseorang", "Bergerak", "Waktu sendiri", "Dipahami", "Belum tahu"],
    },
  ],
  care: "Kalau perasaan ini terasa terlalu berat, ceritakan ke orang yang kamu percaya atau tenaga profesional. Di halaman Privasi ada nomor bantuan.",
});
