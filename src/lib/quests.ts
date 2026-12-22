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
    name: "Hutan Pikiran",
    module: "Pulihkan Kebiasaan Digital",
    tagline: "Hutan yang tumbuh saat kamu makin sadar dengan layar.",
    playable: true,
    area: "digital",
    ui: { soft: "bg-moss-100", text: "text-moss-700", border: "border-moss-300", solid: "bg-moss-700", ring: "ring-moss-300" },
  },
  {
    id: "focus",
    slug: "focus-kingdom",
    name: "Kerajaan Fokus",
    module: "Bangun Kembali Fokus",
    tagline: "Kerajaan yang dibangun dari langkah-langkah kecil.",
    playable: true,
    area: "fokus",
    ui: { soft: "bg-sun-100", text: "text-sun-700", border: "border-sun-300", solid: "bg-sun-700", ring: "ring-sun-300" },
  },
  {
    id: "dream",
    slug: "dreamland",
    name: "Negeri Istirahat",
    module: "Rawat Kebiasaan Tidur",
    tagline: "Dunia malam yang tenang untuk rutinitas tidur.",
    playable: true,
    area: "tidur",
    ui: { soft: "bg-dusk-100", text: "text-dusk-700", border: "border-dusk-300", solid: "bg-dusk-700", ring: "ring-dusk-300" },
  },
  {
    id: "academy",
    slug: "knowledge-academy",
    name: "Akademi Pengetahuan",
    module: "Kenali Cara Belajarmu",
    tagline: "Akademi tempat belajar diuji, diulang, dan dipahami.",
    playable: true,
    area: "belajar",
    ui: { soft: "bg-sky-100", text: "text-sky-700", border: "border-sky-300", solid: "bg-sky-700", ring: "ring-sky-300" },
  },
  {
    id: "compass",
    slug: "life-compass-island",
    name: "Pulau Kompas Hidup",
    module: "Temukan Arah Hidup",
    tagline: "Pulau untuk menjelajahi nilai, minat, dan arah.",
    playable: true,
    area: "arah",
    ui: { soft: "bg-blush-100", text: "text-blush-700", border: "border-blush-300", solid: "bg-blush-700", ring: "ring-blush-300" },
  },
];

export const PLAYABLE_WORLDS = WORLDS.filter((w) => w.playable);
export const worldBySlug = (slug: string) => WORLDS.find((w) => w.slug === slug);
export const worldById = (id: WorldId) => WORLDS.find((w) => w.id === id)!;

export interface Quest {
  id: string;
  world: WorldId;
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
  /** Misi baru muncul bila syarat ini terpenuhi (mis. cukup catatan untuk ditinjau). */
  gate?: (state: BloomState) => boolean;
}

export const REVIEW_STATUS = "Draf awal, belum ditinjau psikolog/klinisi (Desember 2026)";

/** Checklist misi offline wajib lengkap sebelum pengguna dapat masuk ke refleksi. */
export function isChecklistComplete(stepCount: number, checked: boolean[]): boolean {
  return stepCount > 0 && Array.from({ length: stepCount }, (_, index) => checked[index] === true).every(Boolean);
}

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
    gate: (st) => st.entries.length >= 3,
    why: "Melihat ringkasan membantu memilih satu hal untuk dicoba, bukan memperbaiki semuanya.",
    basis: "Refleksi dan pemantauan diri (Harkin dkk., 2016)",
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
  // ---- Dreamland ----
  {
    id: "s-diary",
    world: "dream",
    title: "Catat tidur semalam",
    summary: "Dua menit untuk melihat pola tidurmu.",
    minutes: 2,
    kind: "tool",
    tool: "sleep-diary",
    xp: 10,
    why: "Catatan tidur membantu melihat pola, tanpa perlu menilai diri.",
    basis: "Pemantauan diri (Harkin dkk., 2016)",
  },
  {
    id: "s-caffeine",
    world: "dream",
    title: "Cek kafein dan kebiasaan malam",
    summary: "Lihat apa yang memengaruhi malammu.",
    minutes: 3,
    kind: "tool",
    tool: "caffeine-log",
    xp: 10,
    why: "Kafein dan aktivitas menjelang tidur sering berpengaruh pada tidur.",
    basis: "Kebiasaan tidur umum (Qaseem dkk., ACP 2016, untuk insomnia: terapi perilaku sebagai pilihan pertama bersama profesional)",
  },
  {
    id: "s-routine",
    world: "dream",
    title: "Pilih rutinitas malam",
    summary: "Satu sampai tiga langkah kecil untuk malam ini.",
    minutes: 3,
    kind: "tool",
    tool: "sleep-routine",
    xp: 15,
    why: "Rutinitas kecil yang pasti dijalankan lebih berguna daripada rencana besar.",
    basis: "Niat implementasi (Gollwitzer, 1999)",
  },
  {
    id: "s-unload",
    world: "dream",
    title: "Tuang isi kepala sebelum tidur",
    summary: "Pindahkan pikiran ke tulisan.",
    minutes: 5,
    kind: "tool",
    tool: "mind-unload",
    xp: 15,
    why: "Menulis daftar hal yang menunggu besok dapat membantu pikiran lebih tenang saat tidur (Scullin dkk., 2018).",
    basis: "Menulis daftar tugas sebelum tidur (Scullin dkk., 2018, J Exp Psychol Gen)",
  },
  {
    id: "s-relax",
    world: "dream",
    title: "Napas tenang 3 menit",
    summary: "Napas pelan 4-6 dengan panduan.",
    minutes: 3,
    kind: "tool",
    tool: "relaxation",
    xp: 15,
    why: "Napas yang pelan membantu tubuh beralih ke suasana istirahat.",
    basis: "Relaksasi pernapasan, pendekatan umum (bukan terapi)",
  },
  {
    id: "s-edu",
    world: "dream",
    title: "Baca enam kebiasaan tidur sehat",
    summary: "Informasi umum, bukan pengobatan.",
    minutes: 4,
    kind: "tool",
    tool: "sleep-edu",
    xp: 10,
    cadenceDays: 14,
    why: "Mengetahui kebiasaan dasar memudahkan memilih satu yang mau dicoba.",
    basis: "Kebiasaan tidur umum (Qaseem dkk., ACP 2016, untuk insomnia: terapi perilaku sebagai pilihan pertama bersama profesional)",
  },
  {
    id: "s-env",
    world: "dream",
    title: "Rapikan kamar tidur",
    summary: "Misi offline. Ubah satu hal kecil di kamarmu.",
    minutes: 5,
    kind: "offline",
    steps: [
      "Redupkan atau matikan lampu yang tidak perlu di sekitar kasur.",
      "Pindahkan ponsel agar tidak terjangkau dari kasur, atau minimal letakkan terbalik.",
      "Cek suhu dan ventilasi. Buka jendela atau atur kipas bila perlu.",
    ],
    xp: 15,
    why: "Lingkungan yang gelap, sejuk, dan tenang mendukung tidur lebih nyaman.",
    basis: "Kebiasaan tidur umum (Qaseem dkk., ACP 2016, untuk insomnia: terapi perilaku sebagai pilihan pertama bersama profesional)",
  },
  {
    id: "s-review",
    world: "dream",
    title: "Tinjau tidurmu minggu ini",
    summary: "Lihat ringkasan dari catatan tidurmu.",
    minutes: 5,
    kind: "tool",
    tool: "sleep-review",
    xp: 20,
    cadenceDays: 7,
    gate: (st) => st.entries.filter((e) => e.type === "sleep-diary").length >= 3,
    why: "Meninjau pola membantu memilih satu hal untuk dicoba.",
    basis: "Pemantauan diri (Harkin dkk., 2016)",
  },
  // ---- Knowledge Academy ----
  {
    id: "l-check",
    world: "academy",
    title: "Cek cara belajarmu",
    summary: "Lihat teknik belajar yang kamu pakai sekarang.",
    minutes: 4,
    kind: "tool",
    tool: "learning-check",
    xp: 10,
    cadenceDays: 14,
    why: "Mengetahui teknik yang dipakai memudahkan mengganti satu yang kurang efektif.",
    basis: "Dunlosky dkk., 2013, Psychological Science in the Public Interest",
  },
  {
    id: "l-plan",
    world: "academy",
    title: "Susun rencana belajar yang disebar",
    summary: "Sesi pendek di beberapa hari.",
    minutes: 5,
    kind: "tool",
    tool: "study-planner",
    xp: 15,
    why: "Belajar yang disebar lebih awet daripada belajar sekaligus.",
    basis: "Efek jeda belajar (Cepeda dkk., 2006, Psychological Bulletin)",
  },
  {
    id: "l-cards",
    world: "academy",
    title: "Buat kartu belajar",
    summary: "Pertanyaan di depan, jawaban singkat di belakang.",
    minutes: 6,
    kind: "tool",
    tool: "flashcard-create",
    xp: 15,
    why: "Kartu mendorong latihan mengingat, bukan sekadar membaca ulang.",
    basis: "Dunlosky dkk., 2013, Psychological Science in the Public Interest",
  },
  {
    id: "l-recall",
    world: "academy",
    title: "Ulang kartu yang jatuh tempo",
    summary: "Coba ingat dulu, baru buka jawaban.",
    minutes: 5,
    kind: "tool",
    tool: "flashcard-review",
    xp: 20,
    gate: (st) => st.cards.length > 0,
    why: "Menguji diri dengan jeda yang diatur termasuk teknik berguna tinggi.",
    basis: "Dunlosky dkk., 2013, Psychological Science in the Public Interest",
  },
  {
    id: "l-teach",
    world: "academy",
    title: "Ajari Kuncup satu konsep",
    summary: "Jelaskan dengan katamu sendiri.",
    minutes: 6,
    kind: "tool",
    tool: "teach-mascot",
    xp: 20,
    why: "Menjelaskan membantu menemukan bagian yang belum dipahami.",
    basis: "Penjelasan diri (Chi dkk., 1994, Cognitive Science)",
  },
  {
    id: "l-analytics",
    world: "academy",
    title: "Tinjau belajarmu",
    summary: "Ringkasan kartu dan rencana belajar.",
    minutes: 4,
    kind: "tool",
    tool: "learning-analytics",
    xp: 15,
    cadenceDays: 7,
    gate: (st) => st.cards.length >= 3,
    why: "Melihat bagian yang sering terlewat menunjukkan apa yang perlu diulang.",
    basis: "Dunlosky dkk., 2013, Psychological Science in the Public Interest",
  },
  // ---- Life Compass Island ----
  {
    id: "c-check",
    world: "compass",
    title: "Cek arah hidupmu",
    summary: "Berhenti sebentar dan lihat posisimu.",
    minutes: 4,
    kind: "tool",
    tool: "life-check",
    xp: 10,
    cadenceDays: 14,
    why: "Melihat posisi sekarang adalah awal yang lebih ringan daripada menyusun rencana besar.",
    basis: "Refleksi diri, pendekatan umum (bukan terapi)",
  },
  {
    id: "c-values",
    world: "compass",
    title: "Jelajahi nilai pentingmu",
    summary: "Pilih maksimal tiga nilai.",
    minutes: 6,
    kind: "tool",
    tool: "values-explorer",
    xp: 20,
    why: "Nilai memberi arah, sementara target bisa berubah.",
    basis: "Klarifikasi nilai (Hayes dkk., 2006, Behaviour Research and Therapy)",
  },
  {
    id: "c-interest",
    world: "compass",
    title: "Kenali minat dan kekuatan",
    summary: "Hal yang membuatmu lupa waktu.",
    minutes: 5,
    kind: "tool",
    tool: "interest-strength",
    xp: 15,
    why: "Minat dan kekuatan membantu memilih langkah yang terasa cocok.",
    basis: "Refleksi kekuatan diri, pendekatan umum",
  },
  {
    id: "c-overthink",
    world: "compass",
    title: "Urai satu pikiran yang berputar",
    summary: "Pisahkan yang bisa dan tidak bisa dikendalikan.",
    minutes: 5,
    kind: "tool",
    tool: "overthinking-decoder",
    xp: 15,
    why: "Menamai jenis pikiran membantu mengambil jarak darinya.",
    basis: "Pemisahan kognitif, pendekatan umum (bukan terapi)",
  },
  {
    id: "c-decide",
    world: "compass",
    title: "Pecah satu keputusan",
    summary: "Pilihan, pertimbangan, dan percobaan kecil.",
    minutes: 6,
    kind: "tool",
    tool: "decision-room",
    xp: 20,
    why: "Keputusan yang mudah dibatalkan bisa diuji lewat percobaan kecil.",
    basis: "Pengambilan keputusan, pendekatan umum",
  },
  {
    id: "c-wins",
    world: "compass",
    title: "Catat kemenangan kecil",
    summary: "Satu hal yang berhasil hari ini.",
    minutes: 2,
    kind: "tool",
    tool: "small-wins",
    xp: 10,
    why: "Memperhatikan yang berhasil membantu menjaga arah.",
    basis: "Penetapan tujuan (Locke & Latham, 2002)",
  },
  {
    id: "c-future",
    world: "compass",
    title: "Surat dari dirimu lima tahun lagi",
    summary: "Pesan singkat dari dirimu di masa depan.",
    minutes: 6,
    kind: "tool",
    tool: "future-self",
    xp: 20,
    cadenceDays: 14,
    why: "Merasa terhubung dengan diri masa depan mendukung keputusan hari ini.",
    basis: "Keterhubungan dengan diri masa depan (Hershfield dkk., 2011)",
  },
  {
    id: "c-goal",
    world: "compass",
    title: "Petakan satu tujuan",
    summary: "Tujuan jadi langkah kecil.",
    minutes: 6,
    kind: "tool",
    tool: "goal-map",
    xp: 20,
    why: "Tujuan jelas dengan langkah kecil lebih mudah dijalani.",
    basis: "Penetapan tujuan (Locke & Latham, 2002, American Psychologist)",
  },
  {
    id: "c-emotion",
    world: "compass",
    title: "Beri nama pada perasaanmu",
    summary: "Satu catatan singkat.",
    minutes: 4,
    kind: "tool",
    tool: "emotional-journal",
    xp: 15,
    why: "Menamai perasaan sering membuatnya lebih mudah dihadapi.",
    basis: "Pelabelan afek (Lieberman dkk., 2007, Psychological Science)",
  },
  {
    id: "c-experiment",
    world: "compass",
    title: "Coba satu percobaan kecil",
    summary: "Misi offline. Uji satu minat atau pilihan dalam 20 menit.",
    minutes: 20,
    kind: "offline",
    steps: [
      "Pilih satu hal yang kamu penasaran (menggambar, coding, memasak, menulis, dan lain-lain).",
      "Lakukan selama sekitar 20 menit, tanpa target hasil.",
      "Setelah selesai, catat di kepalamu: apa yang terasa menarik, apa yang tidak.",
    ],
    xp: 20,
    why: "Percobaan kecil memberi informasi nyata tentang minat, lebih dari sekadar menebak.",
    basis: "Eksplorasi karier lewat percobaan kecil, pendekatan umum",
  },
  // ---- Mini game ----
  {
    id: "b-game",
    world: "brain",
    title: "Game: Tukar Cepat",
    summary: "Pilih respons sehat saat dorongan muncul.",
    minutes: 3,
    kind: "tool",
    tool: "game-tukar-cepat",
    xp: 15,
    why: "Berlatih memilih respons pengganti berulang-ulang membuat pilihan itu lebih mudah diingat saat dorongan nyata datang.",
    basis: "Niat implementasi dan pelatihan respons (Gollwitzer, 1999), dikemas sebagai game",
  },
  {
    id: "f-game",
    world: "focus",
    title: "Game: Bintang Jatuh",
    summary: "30 detik melatih menahan refleks mengetuk.",
    minutes: 2,
    kind: "tool",
    tool: "game-bintang-jatuh",
    xp: 15,
    why: "Tugas go/no-go melatih menahan respons otomatis. Ini latihan menyenangkan, bukan terapi dan tidak terbukti menyembuhkan gangguan perhatian.",
    basis: "Tugas go/no-go (paradigma standar penelitian kendali impuls), dikemas sebagai game",
  },
  {
    id: "s-game",
    world: "dream",
    title: "Game: Napas Bintang",
    summary: "Napas pelan dengan tantangan menangkap bintang.",
    minutes: 2,
    kind: "tool",
    tool: "game-napas-bintang",
    xp: 15,
    why: "Menghembuskan napas lebih lama daripada menarik napas membantu tubuh lebih tenang.",
    basis: "Napas lambat, pendekatan umum (bukan terapi)",
  },
  {
    id: "l-game",
    world: "academy",
    title: "Game: Pasangan Kartu",
    summary: "Cocokkan kartu belajarmu sendiri.",
    minutes: 4,
    kind: "tool",
    tool: "game-pasangan-kartu",
    xp: 15,
    gate: (st) => st.cards.length >= 3,
    why: "Mencoba mengingat pasangan kartu adalah latihan mengingat sambil bermain.",
    basis: "Latihan mengingat (Dunlosky dkk., 2013), dikemas sebagai game",
  },
  {
    id: "c-game",
    world: "compass",
    title: "Game: Sortir Nilai",
    summary: "Sortir kartu nilai dengan cepat.",
    minutes: 3,
    kind: "tool",
    tool: "game-sortir-nilai",
    xp: 15,
    why: "Menyortir dengan cepat membantu nilai yang paling terasa muncul ke permukaan.",
    basis: "Klarifikasi nilai (Hayes dkk., 2006), dikemas sebagai game",
  },
];

export const questById = (id: string) => QUESTS.find((q) => q.id === id);
export const questsOfWorld = (w: WorldId) => QUESTS.filter((q) => q.world === w);

// ---- XP, level, pertumbuhan dunia ----

export function xpOf(state: BloomState): number {
  // One-time reward per quest ID. Repeating a cadence-based quest may be useful,
  // but cannot be farmed for unlimited XP.
  const rewarded = new Set<string>();
  return state.completions.reduce((sum, completion) => {
    if (rewarded.has(completion.id)) return sum;
    rewarded.add(completion.id);
    return sum + (completion.rewarded === false ? 0 : questById(completion.id)?.xp ?? 0);
  }, 0);
}

/** Level n dimulai di 20*n*(n-1) XP: 0, 40, 120, 240, ... */
export function levelInfo(xp: number) {
  let level = 1;
  while (xp >= 20 * (level + 1) * level) level++;
  const start = 20 * level * (level - 1);
  const next = 20 * (level + 1) * level;
  return { level, into: xp - start, span: next - start, next };
}

export function growthOf(state: BloomState, world: WorldId): number {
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
  if (area === "tidur") return QUESTS.filter((q) => q.world === "dream");
  if (area === "belajar") return QUESTS.filter((q) => q.world === "academy");
  if (area === "arah") return QUESTS.filter((q) => q.world === "compass");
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
    // misi bergerbang (mis. tinjauan) baru muncul bila sudah ada bahan untuk ditinjau
    .filter(({ q }) => !q.gate || q.gate(state))
    .sort((a, b) => (a.s === b.s ? a.i - b.i : a.s - b.s));
  return list.map((x) => x.q);
}

export function pickMainQuest(state: BloomState, now: Date): Quest | null {
  return rankQuests(state, now)[0] ?? null;
}
