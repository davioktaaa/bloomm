import { z } from "zod";
import { ANALOGI, ANTONIM, KLASIFIKASI, SINONIM } from "./psikotes-bank";

export type Shape = "circle" | "square" | "triangle" | "diamond";
export type Fill = "solid" | "empty" | "half";
export type Figure =
  | { kind: "shapes"; shape: Shape; count: number; fill: Fill }
  | { kind: "cells"; cells: [number, number][] };

export interface Choice { text?: string; figure?: Figure }
export interface Question {
  cat: CategoryId;
  prompt: string;
  /** Teks besar di bawah soal (deret, pasangan kode). */
  stem?: string;
  /** Matriks 3×3 (null = kotak yang dicari) atau satu bentuk acuan. */
  grid?: (Figure | null)[];
  choices: Choice[];
  answer: number;
  why: string;
}

export type CategoryId = "deret" | "huruf" | "hitung" | "sinonim" | "antonim" | "analogi" | "klasifikasi" | "logika" | "figural" | "spasial" | "teliti";

export const CATEGORIES: { id: CategoryId; name: string; group: "Numerik" | "Verbal" | "Logika" | "Visual"; desc: string; icon: string; secPer: number }[] = [
  { id: "deret", name: "Deret Angka", group: "Numerik", desc: "Temukan pola dan angka berikutnya.", icon: "123", secPer: 50 },
  { id: "hitung", name: "Aritmetika", group: "Numerik", desc: "Soal cerita: persen, rasio, kecepatan, kerja.", icon: "±", secPer: 60 },
  { id: "huruf", name: "Deret Huruf", group: "Numerik", desc: "Pola urutan abjad.", icon: "ABC", secPer: 40 },
  { id: "sinonim", name: "Sinonim", group: "Verbal", desc: "Cari persamaan kata.", icon: "≈", secPer: 25 },
  { id: "antonim", name: "Antonim", group: "Verbal", desc: "Cari lawan kata.", icon: "↔", secPer: 25 },
  { id: "analogi", name: "Analogi Kata", group: "Verbal", desc: "Hubungan antar kata.", icon: "∶", secPer: 30 },
  { id: "klasifikasi", name: "Klasifikasi", group: "Verbal", desc: "Cari yang tidak sekelompok.", icon: "≠", secPer: 25 },
  { id: "logika", name: "Penalaran Logis", group: "Logika", desc: "Silogisme dan urutan.", icon: "∴", secPer: 55 },
  { id: "figural", name: "Matriks Gambar", group: "Visual", desc: "Lengkapi pola gambar 3×3.", icon: "▦", secPer: 50 },
  { id: "spasial", name: "Rotasi Bentuk", group: "Visual", desc: "Bentuk mana yang sama setelah diputar?", icon: "⟳", secPer: 45 },
  { id: "teliti", name: "Ketelitian", group: "Visual", desc: "Cari salinan kode yang persis sama.", icon: "◎", secPer: 20 },
];

export type Rng = () => number;
/** PRNG kecil berbenih (mulberry32), supaya paket soal bisa diuji ulang. */
export function seeded(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const int = (r: Rng, min: number, max: number) => min + Math.floor(r() * (max - min + 1));
const pick = <T,>(r: Rng, list: readonly T[]) => list[Math.floor(r() * list.length)];
function shuffle<T>(r: Rng, list: readonly T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function mc(r: Rng, q: Omit<Question, "choices" | "answer">, right: Choice, wrong: Choice[]): Question {
  const choices = shuffle(r, [right, ...wrong]);
  return { ...q, choices, answer: choices.indexOf(right) };
}
const textMc = (r: Rng, q: Omit<Question, "choices" | "answer">, right: string, wrong: string[]) =>
  mc(r, q, { text: right }, wrong.map((text) => ({ text })));

function numberMc(r: Rng, q: Omit<Question, "choices" | "answer">, answer: number, fmt: (n: number) => string = String): Question {
  const wrong = new Set<number>();
  const spread = Math.max(3, Math.round(Math.abs(answer) * 0.12));
  while (wrong.size < 3) {
    const n = answer + (r() < 0.5 ? -1 : 1) * int(r, 1, spread);
    if (n !== answer && (n >= 0 || answer < 0)) wrong.add(n);
  }
  return textMc(r, q, fmt(answer), [...wrong].map(fmt));
}

function deret(r: Rng): Question {
  const a = int(r, 2, 12), d = int(r, 2, 9), k = int(r, 2, 3);
  const make = (fn: (i: number) => number) => Array.from({ length: 7 }, (_, i) => fn(i));
  const variants: [number[], string][] = [
    [make((i) => a + i * d), `Selalu ditambah ${d}.`],
    [make((i) => 100 + a - i * d), `Selalu dikurangi ${d}.`],
    [make((i) => a * k ** i), `Selalu dikali ${k}.`],
    [make((i) => a + (d * i * (i + 1)) / 2), `Selisihnya naik ${d} tiap langkah.`],
    [make((i) => (i + d) ** 2), "Bilangan kuadrat berurutan."],
    [make((i) => (i % 2 ? 50 - (i >> 1) * k : a + (i >> 1) * d)), `Dua deret berselang-seling: +${d} dan −${k}.`],
    [make((i) => i).reduce<number[]>((s, i) => [...s, i === 0 ? a : i === 1 ? d : s[i - 1] + s[i - 2]], []), "Jumlah dua angka sebelumnya."],
    [make((i) => i).reduce<number[]>((s, i) => [...s, i === 0 ? a + d : i % 2 ? s[i - 1] * 2 : s[i - 1] - d], []), `Bergantian dikali 2 lalu dikurangi ${d}.`],
    [make((i) => i).reduce<number[]>((s, i) => [...s, i === 0 ? a : s[i - 1] * 2 + k], []), `Dikali 2 lalu ditambah ${k}.`],
  ];
  const [seq, why] = pick(r, variants);
  return numberMc(r, { cat: "deret", prompt: "Angka berikutnya adalah …", stem: `${seq.slice(0, 6).join(",  ")},  …`, why }, seq[6]);
}

const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
function huruf(r: Rng): Question {
  const s = int(r, 0, 25), d = int(r, 1, 4), e = int(r, 1, 3);
  const at = (i: number) => ABC[((i % 26) + 26) % 26];
  const variants: [(i: number) => number, string][] = [
    [(i) => s + i * d, `Maju ${d} huruf setiap langkah (Z kembali ke A).`],
    [(i) => s - i * d, `Mundur ${d} huruf setiap langkah (A kembali ke Z).`],
    [(i) => s + (i * (i + 1)) / 2, "Lompatan bertambah: +1, +2, +3, dan seterusnya."],
    [(i) => (i % 2 ? s + 13 - (i >> 1) * e : s + (i >> 1) * d), `Dua deret berselang-seling: maju ${d} dan mundur ${e}.`],
  ];
  const [fn, why] = pick(r, variants);
  const ans = fn(6);
  return textMc(r, { cat: "huruf", prompt: "Huruf berikutnya adalah …", stem: `${[0, 1, 2, 3, 4, 5].map((i) => at(fn(i))).join(",  ")},  …`, why }, at(ans), [at(ans + 1), at(ans - 1), at(ans + 2)]);
}

const NAMES = ["Andi", "Bima", "Citra", "Dewi", "Eka", "Fajar", "Gita", "Hana"] as const;
const rupiah = (n: number) => `Rp${n.toLocaleString("id-ID")}`;
function hitung(r: Rng): Question {
  const q = (stem: string, why: string) => ({ cat: "hitung" as const, prompt: stem, why });
  const name = pick(r, NAMES);
  switch (int(r, 0, 6)) {
    case 0: {
      const price = int(r, 4, 40) * 10_000, disc = pick(r, [10, 20, 25, 30, 40, 50]);
      const pay = (price * (100 - disc)) / 100;
      return textMc(r, q(`${name} membeli tas seharga ${rupiah(price)} dengan diskon ${disc}%. Berapa yang dibayar?`, `${rupiah(price)} × ${100 - disc}% = ${rupiah(pay)}.`), rupiah(pay), [rupiah(disc === 50 ? price : price - pay), rupiah(pay + 5000), rupiah(pay - 5000)]);
    }
    case 1: {
      const v = pick(r, [30, 40, 45, 60, 75, 80]), t = pick(r, [2, 3, 4, 5]) , s = v * t;
      return numberMc(r, q(`Jarak ${s} km ditempuh dengan kecepatan tetap ${v} km/jam. Berapa jam?`, `Waktu = jarak ÷ kecepatan = ${s} ÷ ${v} = ${t} jam.`), t, (n) => `${n} jam`);
    }
    case 2: {
      const [w1, d1, w2] = pick(r, [[4, 12, 6], [6, 10, 5], [8, 15, 12], [5, 24, 8], [9, 8, 6], [10, 18, 15], [3, 20, 4]]);
      const d2 = (w1 * d1) / w2;
      return numberMc(r, q(`${w1} pekerja menyelesaikan proyek dalam ${d1} hari. Jika ada ${w2} pekerja, berapa hari?`, `Berbalik nilai: ${w1} × ${d1} ÷ ${w2} = ${d2} hari.`), d2, (n) => `${n} hari`);
    }
    case 3: {
      const x = int(r, 2, 5), y = x + int(r, 1, 4), k = int(r, 3, 12);
      return numberMc(r, q(`Perbandingan kelereng ${name} dan temannya ${x} : ${y}. Jumlahnya ${(x + y) * k}. Berapa kelereng ${name}?`, `${x}/${x + y} × ${(x + y) * k} = ${x * k}.`), x * k);
    }
    case 4: {
      const n = 4, avg = int(r, 65, 85), next = avg + int(r, 1, 3) * 5, all = (avg * n + next) / (n + 1);
      return numberMc(r, q(`Rata-rata ${n} nilai adalah ${avg}. Setelah nilai ${next} ditambahkan, berapa rata-rata barunya?`, `(${avg}×${n} + ${next}) ÷ ${n + 1} = ${all}.`), all);
    }
    case 5: {
      const x = int(r, 3, 15), m = int(r, 3, 9), c = int(r, 4, 30);
      return numberMc(r, q(`Jika ${m}x + ${c} = ${m * x + c}, berapa nilai x?`, `x = (${m * x + c} − ${c}) ÷ ${m} = ${x}.`), x);
    }
    default: {
      const base = int(r, 2, 40) * 20, p = pick(r, [5, 15, 25, 35, 45, 60]);
      return numberMc(r, q(`${p}% dari ${base} adalah …`, `${p}/100 × ${base} = ${(p * base) / 100}.`), (p * base) / 100);
    }
  }
}

const WORDS = ["zal", "mino", "kerat", "pulon", "daru", "sefi", "boran", "lumi", "gopi", "wira", "nako", "firu"] as const;
function logika(r: Rng): Question {
  const [a, b, c] = shuffle(r, WORDS);
  const q = (stem: string, why: string) => ({ cat: "logika" as const, prompt: "Manakah kesimpulan yang pasti benar?", stem, why });
  switch (int(r, 0, 4)) {
    case 0:
      return textMc(r, q(`Semua ${a} adalah ${b}. Semua ${b} adalah ${c}.`, "Silogisme berantai: A di dalam B, B di dalam C, jadi A di dalam C."), `Semua ${a} adalah ${c}.`, [`Semua ${c} adalah ${a}.`, `Sebagian ${a} bukan ${c}.`, `Tidak ada ${a} yang ${c}.`]);
    case 1:
      return textMc(r, q(`Semua ${a} adalah ${b}. X bukan ${b}.`, "Kontraposisi: yang bukan B pasti bukan A."), `X bukan ${a}.`, [`X adalah ${a}.`, `X adalah ${b}.`, `Sebagian ${a} adalah X.`]);
    case 2:
      return textMc(r, q(`Tidak ada ${a} yang ${b}. Sebagian ${c} adalah ${a}.`, `${c} yang termasuk ${a} pasti bukan ${b}.`), `Sebagian ${c} bukan ${b}.`, [`Semua ${c} adalah ${b}.`, `Tidak ada ${c} yang ${a}.`, `Semua ${b} adalah ${c}.`]);
    default: {
      const people = shuffle(r, NAMES).slice(0, 4);
      const [w, x, y, z] = people;
      const facts = shuffle(r, [`${w} lebih tinggi dari ${x}.`, `${x} lebih tinggi dari ${y}.`, `${y} lebih tinggi dari ${z}.`]);
      const tallest = r() < 0.5;
      return textMc(r, { cat: "logika", prompt: `Siapa yang paling ${tallest ? "tinggi" : "pendek"}?`, stem: facts.join(" "), why: `Urutan dari tertinggi: ${people.join(" > ")}.` }, tallest ? w : z, people.filter((p) => p !== (tallest ? w : z)));
    }
  }
}

const SHAPES: Shape[] = ["circle", "square", "triangle", "diamond"];
const FILLS: Fill[] = ["solid", "empty", "half"];
function figural(r: Rng): Question {
  const shapes = shuffle(r, SHAPES).slice(0, 3), counts = shuffle(r, [1, 2, 3]), fills = shuffle(r, FILLS);
  const cell = (row: number, col: number): Figure => ({ kind: "shapes", shape: shapes[row], count: counts[col], fill: fills[(row + col) % 3] });
  const grid = Array.from({ length: 9 }, (_, i) => (i === 8 ? null : cell(Math.floor(i / 3), i % 3)));
  const right = cell(2, 2) as Extract<Figure, { kind: "shapes" }>;
  const wrong: Figure[] = [
    { ...right, shape: shapes[int(r, 0, 1)] },
    { ...right, count: counts[int(r, 0, 1)] },
    { ...right, fill: pick(r, FILLS.filter((f) => f !== right.fill)) },
  ];
  return mc(r, { cat: "figural", prompt: "Gambar mana yang mengisi kotak kosong?", grid, why: "Tiap baris punya satu jenis bentuk, tiap kolom punya jumlah tetap, dan isiannya tidak berulang di baris maupun kolom." }, { figure: right }, wrong.map((figure) => ({ figure })));
}

type Cells = [number, number][];
const normalize = (cells: Cells): Cells => {
  const mx = Math.min(...cells.map((c) => c[0])), my = Math.min(...cells.map((c) => c[1]));
  return cells.map(([x, y]) => [x - mx, y - my] as [number, number]).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
};
export const rotate = (cells: Cells, times: number): Cells => {
  let out = cells;
  for (let i = 0; i < times; i++) out = out.map(([x, y]) => [-y, x]);
  return normalize(out);
};
export const mirror = (cells: Cells): Cells => normalize(cells.map(([x, y]) => [-x, y]));
/** Bentuk kiral: bayangan cerminnya tidak pernah sama dengan hasil putaran. */
const POLYOMINOES: Cells[] = [
  [[0, 0], [0, 1], [0, 2], [1, 2]],
  [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3]],
  [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3]],
  [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]],
  [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]],
  [[0, 0], [0, 1], [0, 2], [0, 3], [1, 2]],
  [[0, 0], [1, 0], [0, 1], [0, 2], [0, 3], [1, 3], [2, 3]],
  [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [3, 2]],
];
function spasial(r: Rng): Question {
  const base = pick(r, POLYOMINOES);
  const turned = rotate(base, int(r, 1, 3));
  const flipped = mirror(base);
  const wrong = shuffle(r, [0, 1, 2, 3]).slice(0, 3).map((n) => ({ figure: { kind: "cells" as const, cells: rotate(flipped, n) } }));
  return mc(r, { cat: "spasial", prompt: "Pilih bentuk yang sama dengan acuan setelah DIPUTAR (bukan dicerminkan).", grid: [{ kind: "cells", cells: normalize(base) }], why: "Tiga pilihan lain adalah bayangan cermin; diputar ke arah mana pun tidak akan sama." }, { figure: { kind: "cells", cells: turned } }, wrong);
}

const CODE = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function teliti(r: Rng): Question {
  const code = Array.from({ length: 9 }, () => CODE[int(r, 0, CODE.length - 1)]).join("");
  const wrong = new Set<string>();
  while (wrong.size < 3) {
    const a = code.split("");
    const i = int(r, 0, 7);
    if (r() < 0.5) [a[i], a[i + 1]] = [a[i + 1], a[i]];
    else a[i] = CODE[int(r, 0, CODE.length - 1)];
    if (a.join("") !== code) wrong.add(a.join(""));
  }
  return textMc(r, { cat: "teliti", prompt: "Pilih salinan yang persis sama.", stem: code, why: `Salinan yang benar: ${code}.` }, code, [...wrong]);
}

const parseRows = (raw: string) => raw.trim().split("\n").map((row) => row.split("|"));
const BANK = {
  sinonim: parseRows(SINONIM),
  antonim: parseRows(ANTONIM),
  analogi: parseRows(ANALOGI),
  klasifikasi: parseRows(KLASIFIKASI),
};
export const BANK_SIZE = Object.values(BANK).reduce((n, rows) => n + rows.length, 0);

const GENERATORS = { deret, huruf, hitung, logika, figural, spasial, teliti };

/** Susun `count` soal tanpa pengulangan dalam satu paket. Soal bank dibatasi jumlah barisnya. */
export function buildCategory(cat: CategoryId, count: number, r: Rng): Question[] {
  if (cat in BANK) {
    const key = cat as keyof typeof BANK;
    return shuffle(r, BANK[key]).slice(0, count).map(([stem, right, ...wrong]) => {
      const prompt = key === "sinonim" ? "Persamaan kata dari:" : key === "antonim" ? "Lawan kata dari:" : key === "analogi" ? "Lengkapi analogi berikut." : stem;
      const why = key === "sinonim" ? `${stem} berarti ${right.toLowerCase()}.` : key === "antonim" ? `Lawan kata ${stem.toLowerCase()} adalah ${right.toLowerCase()}.` : key === "analogi" ? `Pasangan yang tepat: ${stem.replace("…", right)}.` : `${right} berbeda golongan dari tiga lainnya.`;
      return textMc(r, { cat, prompt, stem: key === "klasifikasi" ? undefined : stem, why }, right, wrong);
    });
  }
  const make = GENERATORS[cat as keyof typeof GENERATORS];
  const seen = new Set<string>();
  const out: Question[] = [];
  // Batas percobaan mencegah putaran tanpa akhir bila variasi habis.
  for (let tries = 0; out.length < count && tries < count * 30; tries++) {
    const q = make(r);
    const key = JSON.stringify([q.stem, q.stem ? null : q.prompt, q.grid, q.grid ? q.choices[q.answer] : null]);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(q);
  }
  return out;
}

export interface Mode { id: string; name: string; desc: string; minutes: number; iq: boolean; feedback: boolean; plan: [CategoryId, number][] }
export const MODES: Mode[] = [
  { id: "iq-cepat", name: "Tes IQ Cepat", desc: "20 soal campuran untuk perkiraan cepat.", minutes: 15, iq: true, feedback: false, plan: [["deret", 4], ["huruf", 2], ["hitung", 3], ["analogi", 3], ["logika", 3], ["figural", 3], ["spasial", 2]] },
  { id: "iq-lengkap", name: "Tes IQ Lengkap", desc: "50 soal dari semua kemampuan.", minutes: 40, iq: true, feedback: false, plan: [["deret", 7], ["huruf", 4], ["hitung", 6], ["sinonim", 4], ["antonim", 4], ["analogi", 5], ["klasifikasi", 3], ["logika", 6], ["figural", 6], ["spasial", 5]] },
  { id: "psikotes", name: "Simulasi Psikotes Kerja", desc: "100 soal, seperti seleksi sungguhan.", minutes: 70, iq: true, feedback: false, plan: [["deret", 12], ["hitung", 12], ["huruf", 6], ["sinonim", 10], ["antonim", 10], ["analogi", 10], ["klasifikasi", 6], ["logika", 10], ["figural", 8], ["spasial", 6], ["teliti", 10]] },
];

export const practiceMode = (cat: CategoryId): Mode => {
  const c = CATEGORIES.find((x) => x.id === cat)!;
  const count = Math.min(20, cat in BANK ? BANK[cat as keyof typeof BANK].length : 20);
  return { id: cat, name: c.name, desc: c.desc, minutes: Math.ceil((count * c.secPer) / 60), iq: false, feedback: true, plan: [[cat, count]] };
};

export const buildTest = (mode: Mode, r: Rng): Question[] => mode.plan.flatMap(([cat, n]) => buildCategory(cat, n, r));

/** Perkiraan hiburan, BUKAN IQ terstandar: akurasi dipetakan linear ke 70–135. */
export function iqEstimate(correct: number, total: number): { score: number; band: string } {
  const score = Math.round(70 + 65 * (total ? correct / total : 0));
  const band = score >= 120 ? "Sangat tinggi" : score >= 110 ? "Di atas rata-rata" : score >= 90 ? "Rata-rata" : score >= 80 ? "Di bawah rata-rata" : "Perlu banyak latihan";
  return { score, band };
}

export const KRAEPELIN = { rounds: 20, secPerRound: 15 };
/** Deret digit Kraepelin/Pauli: jumlahkan dua digit bersebelahan, jawab digit terakhirnya. */
export const digits = (r: Rng, n: number) => Array.from({ length: n }, () => int(r, 0, 9));

export const PSIKOTES_KEY = "bloom-psikotes-v1";
const runSchema = z.object({ mode: z.string().max(40), date: z.string().max(30), correct: z.number().int().min(0), total: z.number().int().min(1), seconds: z.number().min(0) });
export type TestRun = z.infer<typeof runSchema>;
const historySchema = z.array(runSchema).max(50);
export function parseHistory(raw: string): TestRun[] {
  try {
    const parsed = historySchema.safeParse(JSON.parse(raw || "[]"));
    return parsed.success ? parsed.data : [];
  } catch { return []; }
}
