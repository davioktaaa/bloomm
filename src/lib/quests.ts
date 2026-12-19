import type { BloomState, FocusArea, ToolSlug } from "./schema";
import { daysSince, sameLocalDay } from "./util";

export type WorldId = "brain" | "focus" | "dream" | "academy" | "compass";

export interface World {
  id: WorldId;
  slug: string;
  name: string;
  module: string;
  tagline: string;
  playable: boolean;
  area: FocusArea;
  /** Kelas Tailwind literal supaya ikut ter-generate. */
  ui: { soft: string; text: string; border: string; solid: string; ring: string };
}

export const WORLDS: World[] = [
  {
    id: "brain",
    slug: "brain-forest",
    name: "Brain Forest",
    module: "Brain Reset",
    tagline: "Hutan yang tumbuh saat kamu makin sadar dengan layar.",
    playable: true,
    area: "digital",
    ui: { soft: "bg-moss-100", text: "text-moss-700", border: "border-moss-300", solid: "bg-moss-700", ring: "ring-moss-300" },
  },
  {
    id: "focus",
    slug: "focus-kingdom",
    name: "Focus Kingdom",
    module: "Focus Rebuild",
    tagline: "Kerajaan yang dibangun dari langkah-langkah kecil.",
    playable: true,
    area: "fokus",
    ui: { soft: "bg-sun-100", text: "text-sun-700", border: "border-sun-300", solid: "bg-sun-700", ring: "ring-sun-300" },
  },
  {
    id: "dream",
    slug: "dreamland",
    name: "Dreamland",
    module: "Sleep Repair",
    tagline: "Dunia malam yang tenang untuk rutinitas tidur.",
    playable: false,
    area: "tidur",
    ui: { soft: "bg-dusk-100", text: "text-dusk-700", border: "border-dusk-300", solid: "bg-dusk-700", ring: "ring-dusk-300" },
  },
  {
    id: "academy",
    slug: "knowledge-academy",
    name: "Knowledge Academy",
    module: "Learning DNA",
    tagline: "Akademi tempat belajar diuji, diulang, dan dipahami.",
    playable: false,
    area: "belajar",
    ui: { soft: "bg-sky-100", text: "text-sky-700", border: "border-sky-300", solid: "bg-sky-700", ring: "ring-sky-300" },
  },
  {
    id: "compass",
    slug: "life-compass-island",
    name: "Life Compass Island",
    module: "Life Compass",
    tagline: "Pulau untuk menjelajahi nilai, minat, dan arah.",
    playable: false,
    area: "arah",
    ui: { soft: "bg-blush-100", text: "text-blush-700", border: "border-blush-300", solid: "bg-blush-700", ring: "ring-blush-300" },
  },
];

export const PLAYABLE_WORLDS = WORLDS.filter((w) => w.playable);
export const worldBySlug = (slug: string) => WORLDS.find((w) => w.slug === slug);
export const worldById = (id: WorldId) => WORLDS.find((w) => w.id === id)!;

export interface Quest {
  id: string;
  world: "brain" | "focus";
  title: string;
  summary: string;
  minutes: number;
  kind: "tool" | "offline";
  tool?: ToolSlug;
  steps?: string[];
  xp: number;
  why: string;
  /** Dasar metode. Status peninjauan ahli ada di REVIEW_STATUS. */
  basis: string;
  /** Selang minimal (hari) sebelum misi ini disarankan lagi. */
  cadenceDays?: number;
}

export const REVIEW_STATUS = "Draf awal, belum ditinjau psikolog/klinisi (Desember 2026)";

export const QUESTS: Quest[] = [
  // ---- Brain Forest ----
  {
    id: "b-habit",
    world: "brain",
    title: "Catat kebiasaan layarmu hari ini",
    summary: "Tiga menit untuk melihat pola, tanpa menilai.",
    minutes: 3,
    kind: "tool",
    tool: "habit-checkin",
    xp: 10,
    why: "Mencatat dulu membuat kebiasaan lebih terlihat. Belum perlu mengubah apa pun.",
    basis: "Pemantauan diri (Harkin dkk., 2016, Psychological Bulletin)",
  },
  {
    id: "b-trigger",
    world: "brain",
    title: "Kenali pemicu scroll",
    summary: "Apa yang terjadi sebelum jempolmu mulai bergerak?",
    minutes: 4,
    kind: "tool",
    tool: "trigger-journal",
    xp: 15,
    why: "Dorongan sering datang dari perasaan atau situasi tertentu. Mengenalinya memberi ruang untuk memilih.",
    basis: "Pencatatan pemicu, pendekatan perilaku umum",
  },
  {
    id: "b-urge",
    world: "brain",
    title: "Jeda 60 detik",
    summary: "Amati dorongan datang dan pergi sebelum memutuskan apa pun.",
    minutes: 2,
    kind: "tool",
    tool: "urge-pause",
    xp: 10,
    why: "Dorongan biasanya naik lalu turun dengan sendirinya. Jeda singkat memberi waktu untuk memilih.",
    basis: "Urge surfing (Bowen & Marlatt, 2009, Psychology of Addictive Behaviors)",
  },
  {
    id: "b-boundary",
    world: "brain",
    title: "Pilih satu atau dua batas kecil",
    summary: "Batas yang realistis, bukan aturan besar.",
    minutes: 5,
    kind: "tool",
    tool: "boundaries",
    xp: 15,
    why: "Batas kecil yang bisa kamu jalani lebih awet daripada larangan besar yang cepat ditinggalkan.",
    basis: "Pengaturan lingkungan / stimulus control, pendekatan perilaku umum",
  },
  {
    id: "b-walk",
    world: "brain",
    title: "Jalan 10 menit tanpa ponsel di tangan",
    summary: "Misi offline. Kamu boleh menutup halaman ini dan kembali setelah selesai.",
    minutes: 10,
    kind: "offline",
    steps: [
      "Simpan ponsel di tas atau saku, bukan di tangan.",
      "Jalan kaki sekitar 10 menit, ke mana saja.",
      "Perhatikan tiga hal yang kamu lihat dan dua suara yang kamu dengar.",
    ],
    xp: 15,
    why: "Gerak ringan di luar layar memberi jeda bagi perhatian.",
    basis: "Pedoman aktivitas fisik WHO (aktivitas ringan tetap bermanfaat)",
  },
  {
    id: "b-meal",
    world: "brain",
    title: "Makan satu kali tanpa layar",
    summary: "Misi offline. Nikmati makanannya, itu saja.",
    minutes: 15,
    kind: "offline",
    steps: [
      "Pilih satu waktu makan hari ini.",
      "Taruh ponsel di luar jangkauan tangan.",
      "Makan perlahan dan perhatikan rasa serta teksturnya.",
    ],
    xp: 10,
    why: "Mengembalikan perhatian ke satu hal yang sedang dilakukan melatih rasa kendali atas perhatian.",
    basis: "Mindful eating, pendekatan perhatian penuh (bukan terapi)",
  },
  {
    id: "b-read",
    world: "brain",
    title: "Baca 10 halaman tanpa berpindah-pindah",
    summary: "Deep Reading Quest. Misi offline.",
    minutes: 15,
    kind: "offline",
    steps: [
      "Pilih bacaan yang kamu mau: buku, artikel panjang, atau modul kuliah.",
      "Taruh ponsel di luar jangkauan tangan.",
      "Baca sekitar 10 halaman atau 15 menit. Berhenti kapan pun kalau perlu.",
      "Tulis satu kalimat tentang apa yang kamu tangkap, di kertas juga boleh.",
    ],
    xp: 20,
    why: "Bertahan pada satu bacaan adalah latihan perhatian yang bisa dibangun pelan-pelan.",
    basis: "Latihan perhatian bertahap, praktik umum",
  },
  {
    id: "b-make",
    world: "brain",
    title: "Buat sesuatu dengan tangan 15 menit",
    summary: "Menggambar, memasak, merapikan, atau menulis tangan. Misi offline.",
    minutes: 15,
    kind: "offline",
    steps: [
      "Pilih satu hal kecil yang kamu mau coba.",
      "Kerjakan 15 menit tanpa ponsel.",
      "Berhenti saat waktunya habis. Tidak harus selesai.",
    ],
    xp: 15,
    why: "Aktivitas yang bermakna di luar layar menjadi pengganti yang nyata untuk scrolling.",
    basis: "Aktivasi perilaku, pendekatan umum (bukan terapi)",
  },
  {
    id: "b-social",
    world: "brain",
    title: "Ngobrol langsung 10 menit",
    summary: "Misi offline. Satu orang, tanpa layar di antara kalian.",
    minutes: 10,
    kind: "offline",
    steps: [
      "Pilih satu orang yang nyaman buatmu: teman, keluarga, atau rekan.",
      "Ajak ngobrol langsung atau telepon singkat.",
      "Tanyakan kabarnya dan dengarkan jawabannya.",
    ],
    xp: 15,
    why: "Kebersamaan nyata adalah alternatif yang sering terlupakan saat bosan atau sepi.",
    basis: "Aktivasi perilaku, pendekatan umum (bukan terapi)",
  },
  {
    id: "b-weekly",
    world: "brain",
    title: "Refleksi digital mingguan",
    summary: "Lihat pola minggu ini tanpa menghakimi.",
    minutes: 5,
    kind: "tool",
    tool: "weekly-reflection",
    xp: 20,
    cadenceDays: 7,
    why: "Melihat ringkasan membantu memilih satu hal untuk dicoba, bukan memperbaiki semuanya.",
    basis: "Refleksi dan pemantauan diri (Harkin dkk., 2016)",
  },
  {
    id: "b-deck",
    world: "brain",
    title: "Pilih kegiatan pengganti scroll",
    summary: "Kartu ide sesuai waktu, energi, dan tempatmu sekarang.",
    minutes: 3,
    kind: "tool",
    tool: "activity-deck",
    xp: 10,
    why: "Saat dorongan datang, punya pilihan yang sudah siap lebih mudah daripada memikirkannya dari nol.",
    basis: "Aktivasi perilaku, pendekatan umum (bukan terapi)",
  },
  // ---- Focus Kingdom ----
  {
    id: "f-check",
    world: "focus",
    title: "Cek kesiapan fokus",
    summary: "Apa yang sedang menghalangi? Mari lihat dulu.",
    minutes: 3,
    kind: "tool",
    tool: "focus-check",
    xp: 10,
    why: "Kesulitan fokus bisa punya banyak sebab. Mengenali yang paling terasa membantu memilih langkah.",
    basis: "Pemantauan diri dan pemecahan masalah, pendekatan umum",
  },
  {
    id: "f-breakdown",
    world: "focus",
    title: "Pecah tugas jadi langkah pertama",
    summary: "Dari tugas besar ke satu langkah yang bisa dimulai sekarang.",
    minutes: 5,
    kind: "tool",
    tool: "task-breakdown",
    xp: 15,
    why: "Tugas besar terasa berat. Langkah pertama yang jelas lebih mudah dimulai.",
    basis: "Penetapan tujuan dan sub-tujuan (Locke & Latham, 2002, American Psychologist)",
  },
  {
    id: "f-intent",
    world: "focus",
    title: "Buat rencana Jika-Maka",
    summary: "Siapkan respons untuk saat godaan atau gangguan muncul.",
    minutes: 4,
    kind: "tool",
    tool: "intention",
    xp: 15,
    why: "Rencana spesifik berbentuk 'jika X, maka Y' membantu tindakan terjadi saat situasinya benar-benar muncul.",
    basis: "Implementation intentions (Gollwitzer, 1999, American Psychologist)",
  },
  {
    id: "f-timer",
    world: "focus",
    title: "Satu sesi fokus fleksibel",
    summary: "Durasi kamu yang tentukan. Berhenti kapan pun tanpa hukuman.",
    minutes: 15,
    kind: "tool",
    tool: "focus-timer",
    xp: 20,
    why: "Durasi yang sesuai kondisimu lebih penting daripada target tertentu.",
    basis: "Praktik umum bekerja dalam blok waktu dengan jeda. Bukan klaim klinis.",
  },
  {
    id: "f-distract",
    world: "focus",
    title: "Catat satu gangguan",
    summary: "Apa yang menarik perhatianmu, dan apa yang terjadi setelahnya?",
    minutes: 2,
    kind: "tool",
    tool: "distraction-journal",
    xp: 10,
    why: "Gangguan yang tercatat lebih mudah diantisipasi daripada yang hanya dirasakan.",
    basis: "Pemantauan diri (Harkin dkk., 2016)",
  },
  {
    id: "f-env",
    world: "focus",
    title: "Rapikan ruang belajar",
    summary: "Misi offline. Lingkungan kecil, dampak yang terasa.",
    minutes: 10,
    kind: "offline",
    steps: [
      "Singkirkan barang yang tidak kamu butuhkan dari meja.",
      "Taruh ponsel di luar jangkauan tangan atau aktifkan mode senyap.",
      "Siapkan air minum dan alat yang dibutuhkan.",
      "Catat satu hal yang paling mengganggu, lalu tentukan satu cara mengurangi.",
    ],
    xp: 15,
    why: "Mengurangi godaan di sekitar lebih ringan daripada mengandalkan tekad terus-menerus.",
    basis: "Pengaturan lingkungan / stimulus control, pendekatan perilaku umum",
  },
  {
    id: "f-envbuild",
    world: "focus",
    title: "Rancang ruang belajarmu",
    summary: "Pilih apa yang mau disiapkan, lalu tentukan satu hal yang paling mengganggu.",
    minutes: 5,
    kind: "tool",
    tool: "env-builder",
    xp: 15,
    why: "Menata lingkungan sebelum mulai mengurangi godaan tanpa mengandalkan tekad.",
    basis: "Pengaturan lingkungan / stimulus control, pendekatan perilaku umum",
  },
  {
    id: "f-review",
    world: "focus",
    title: "Tinjau sesi fokusmu",
    summary: "Apa yang membantu? Apa yang mau diubah?",
    minutes: 4,
    kind: "tool",
    tool: "focus-review",
    xp: 15,
    why: "Tinjauan singkat mengubah pengalaman menjadi bahan penyesuaian.",
    basis: "Refleksi dan pemantauan diri (Harkin dkk., 2016)",
  },
];

export const questById = (id: string) => QUESTS.find((q) => q.id === id);
export const questsOfWorld = (w: "brain" | "focus") => QUESTS.filter((q) => q.world === w);

// ---- Pertanyaan lanjutan onboarding: tiap jawaban menunjuk satu misi pembuka ----

export interface FollowUpOption {
  label: string;
  /** Misi yang diutamakan bila belum pernah dikerjakan. Kosong = tidak memengaruhi pilihan. */
  quest?: string;
}

export const FOLLOW_UPS: Partial<Record<FocusArea, { q: string; options: FollowUpOption[] }>> = {
  digital: {
    q: "Kapan paling sulit berhenti scroll?",
    options: [
      { label: "Malam sebelum tidur", quest: "b-boundary" },
      { label: "Saat belajar atau mengerjakan tugas", quest: "b-read" },
      { label: "Saat bosan", quest: "b-deck" },
      { label: "Saat stres atau cemas", quest: "b-urge" },
      { label: "Hampir sepanjang hari", quest: "b-habit" },
    ],
  },
  fokus: {
    q: "Apa yang paling sering menghalangimu mulai?",
    options: [
      { label: "Tugas terasa terlalu besar", quest: "f-breakdown" },
      { label: "Tergoda membuka ponsel", quest: "f-intent" },
      { label: "Cepat lelah atau mengantuk", quest: "f-check" },
      { label: "Lingkungan berisik", quest: "f-envbuild" },
      { label: "Tidak tahu harus mulai dari mana", quest: "f-breakdown" },
    ],
  },
};

export function followUpQuestId(area: FocusArea | null, followUp: string | null): string | null {
  if (!area || !followUp) return null;
  return FOLLOW_UPS[area]?.options.find((o) => o.label === followUp)?.quest ?? null;
}

// ---- XP, level, pertumbuhan dunia ----

export function xpOf(state: BloomState): number {
  return state.completions.reduce((sum, c) => sum + (questById(c.id)?.xp ?? 0), 0);
}

/** Level n dimulai di 20*n*(n-1) XP: 0, 40, 120, 240, ... */
export function levelInfo(xp: number) {
  let level = 1;
  while (xp >= 20 * (level + 1) * level) level++;
  const start = 20 * level * (level - 1);
  const next = 20 * (level + 1) * level;
  return { level, into: xp - start, span: next - start, next };
}

export function growthOf(state: BloomState, world: "brain" | "focus"): number {
  return state.completions.filter((c) => questById(c.id)?.world === world).length;
}

// ---- Pemilihan misi utama ----

function lastDone(state: BloomState, id: string): string | null {
  let best: string | null = null;
  for (const c of state.completions) if (c.id === id && (!best || c.at > best)) best = c.at;
  return best;
}

export function questsForArea(area: FocusArea | null): Quest[] {
  if (area === "digital") return QUESTS.filter((q) => q.world === "brain");
  if (area === "fokus") return QUESTS.filter((q) => q.world === "focus");
  return QUESTS;
}

export function completedToday(state: BloomState, now: Date): number {
  return state.completions.filter((c) => sameLocalDay(new Date(c.at), now)).length;
}

/**
 * Pilih misi berikutnya. Aturan: hormati selang minimal, hindari misi yang
 * dilewati dalam 24 jam, utamakan yang belum pernah dilakukan, lalu yang
 * paling lama tidak dilakukan. Tidak ada streak atau hukuman.
 */
export function rankQuests(state: BloomState, now: Date, exclude: string[] = []): Quest[] {
  const pool = questsForArea(state.profile.focusArea);
  const eligible = (q: Quest) => {
    if (exclude.includes(q.id)) return false;
    const skippedRecently = state.skips.some((s) => s.id === q.id && daysSince(s.at, now) < 1);
    if (skippedRecently) return false;
    const done = lastDone(state, q.id);
    if (q.cadenceDays && done && daysSince(done, now) < q.cadenceDays) return false;
    return true;
  };
  const score = (q: Quest) => {
    const done = lastDone(state, q.id);
    return done ? new Date(done).getTime() : -Infinity;
  };
  const list = (pool.filter(eligible).length ? pool.filter(eligible) : pool.filter((q) => !exclude.includes(q.id)))
    .map((q, i) => ({ q, i, s: score(q) }))
    // misi mingguan baru muncul bila sudah ada catatan yang bisa direfleksikan
    .filter(({ q }) => q.id !== "b-weekly" || state.entries.length >= 3)
    .sort((a, b) => (a.s === b.s ? a.i - b.i : a.s - b.s));
  const ranked = list.map((x) => x.q);
  // jawaban onboarding: misi yang cocok didahulukan selama belum pernah dikerjakan
  const pref = followUpQuestId(state.profile.focusArea, state.profile.followUp);
  const at = pref ? ranked.findIndex((q) => q.id === pref) : -1;
  if (pref && at > 0 && !lastDone(state, pref)) ranked.unshift(...ranked.splice(at, 1));
  return ranked;
}

export function pickMainQuest(state: BloomState, now: Date): Quest | null {
  return rankQuests(state, now)[0] ?? null;
}
