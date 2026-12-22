"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useStored } from "@/lib/useStored";
import { AnimatedLessons } from "./AnimatedLessons";

type Category = "Semua" | "Hewan" | "Tumbuhan" | "Bumi" | "Antariksa" | "Sains";
type Fact = { id: string; category: Exclude<Category, "Semua">; title: string; fact: string; detail: string; emoji: string; color: string };
const FACTS: Fact[] = [
  { id: "octopus", category: "Hewan", title: "Gurita punya tiga jantung", fact: "Dua jantung membantu mengalirkan darah ke insang, sementara satu jantung mengalirkannya ke seluruh tubuh.", detail: "Darah gurita mengandung hemosianin yang memakai tembaga untuk mengikat oksigen. Karena itu darahnya tampak kebiruan.", emoji: "🐙", color: "bg-sky-100" },
  { id: "bee", category: "Hewan", title: "Lebah berkomunikasi lewat tarian", fact: "Lebah madu dapat memberi petunjuk arah dan jarak sumber makanan melalui gerakan tarian.", detail: "Arah gerakan tarian berkaitan dengan posisi matahari, sedangkan pola dan durasinya memberi petunjuk jarak.", emoji: "🐝", color: "bg-sun-100" },
  { id: "axolotl", category: "Hewan", title: "Axolotl dapat menumbuhkan kembali bagian tubuh", fact: "Axolotl mampu meregenerasi anggota tubuh dan beberapa jaringan, termasuk bagian dari jantung dan sumsum tulang belakang.", detail: "Kemampuan regenerasi ini menjadi salah satu topik penting dalam penelitian biologi perkembangan. Bukan berarti semua bagian tubuhnya bisa tumbuh kembali tanpa batas.", emoji: "🦎", color: "bg-blush-100" },
  { id: "migration", category: "Hewan", title: "Burung bermigrasi dengan banyak petunjuk", fact: "Sebagian burung menggunakan matahari, bintang, penanda alam, dan medan magnet Bumi untuk membantu navigasi.", detail: "Cara navigasi berbeda antarspesies. Burung muda pada beberapa spesies bahkan dapat mengikuti arah bawaan sebelum punya pengalaman migrasi.", emoji: "🪽", color: "bg-sky-100" },
  { id: "sunflower", category: "Tumbuhan", title: "Bunga matahari muda mengikuti cahaya", fact: "Kuncup bunga matahari muda dapat bergerak mengikuti posisi matahari sepanjang hari.", detail: "Gerak harian ini disebut heliotropisme. Saat dewasa, banyak kepala bunga matahari berhenti mengikuti matahari dan cenderung menghadap ke timur.", emoji: "🌻", color: "bg-sun-100" },
  { id: "bamboo", category: "Tumbuhan", title: "Bambu termasuk keluarga rumput", fact: "Bambu bukan pohon berkayu sejati; bambu termasuk kelompok rumput-rumputan.", detail: "Beberapa jenis bambu tumbuh sangat cepat dalam kondisi yang sesuai. Kecepatan tumbuhnya berbeda menurut spesies dan lingkungan.", emoji: "🎋", color: "bg-moss-100" },
  { id: "mangrove", category: "Tumbuhan", title: "Mangrove membantu melindungi pesisir", fact: "Akar mangrove dapat meredam energi gelombang dan membantu menahan sedimen di wilayah pesisir.", detail: "Hutan mangrove juga menjadi habitat berbagai organisme dan menyimpan karbon. Perlindungannya tetap perlu disertai pengelolaan pesisir yang baik.", emoji: "🌳", color: "bg-moss-100" },
  { id: "venus", category: "Tumbuhan", title: "Venus flytrap menghitung sentuhan", fact: "Perangkap Venus flytrap biasanya perlu menerima lebih dari satu rangsangan dalam waktu singkat sebelum menutup.", detail: "Mekanisme ini membantu tanaman menghindari penutupan yang sia-sia akibat sentuhan kecil seperti tetesan hujan.", emoji: "🪴", color: "bg-moss-100" },
  { id: "tectonic", category: "Bumi", title: "Permukaan Bumi terus bergerak", fact: "Lempeng tektonik bergerak perlahan dan interaksinya membentuk pegunungan, gempa bumi, serta aktivitas vulkanik.", detail: "Kecepatan gerak lempeng umumnya hanya beberapa sentimeter per tahun—kurang lebih secepat kuku manusia tumbuh.", emoji: "🌋", color: "bg-blush-100" },
  { id: "ocean", category: "Bumi", title: "Laut dalam masih menyimpan banyak misteri", fact: "Sebagian besar lingkungan laut dalam sulit diamati langsung dan masih belum dipetakan dengan detail tinggi.", detail: "Tekanan sangat besar, suhu rendah, dan ketiadaan cahaya matahari membuat eksplorasi laut dalam menantang.", emoji: "🌊", color: "bg-sky-100" },
  { id: "venusday", category: "Antariksa", title: "Satu hari di Venus lebih lama dari setahunnya", fact: "Venus berotasi sangat lambat; satu putaran rotasinya lebih lama daripada waktu yang dibutuhkan untuk mengorbit Matahari.", detail: "Venus juga berotasi berlawanan arah dibandingkan sebagian besar planet di Tata Surya.", emoji: "🪐", color: "bg-dusk-100" },
  { id: "sunlight", category: "Antariksa", title: "Cahaya Matahari butuh waktu untuk sampai ke Bumi", fact: "Cahaya Matahari memerlukan sekitar 8 menit 20 detik untuk mencapai Bumi.", detail: "Jadi, saat kita melihat Matahari, kita melihatnya sebagaimana keadaannya beberapa menit yang lalu.", emoji: "☀️", color: "bg-sun-100" },
  { id: "water", category: "Sains", title: "Air dapat mengembang saat membeku", fact: "Es memiliki struktur kristal yang membuat volumenya lebih besar daripada air cair dengan massa yang sama.", detail: "Karena massa jenis es lebih rendah, es mengapung di air. Lapisan es di permukaan danau juga dapat membantu mengisolasi air di bawahnya.", emoji: "🧊", color: "bg-sky-100" },
  { id: "lightning", category: "Sains", title: "Petir jauh lebih panas daripada permukaan Matahari", fact: "Saluran petir dapat memanaskan udara di sekitarnya hingga suhu yang jauh lebih tinggi daripada suhu permukaan Matahari.", detail: "Pemanasan udara yang sangat cepat membuat udara mengembang mendadak dan menghasilkan gelombang suara yang kita dengar sebagai guntur.", emoji: "⚡", color: "bg-dusk-100" },
];

const QUIZ = [
  { q: "Gurita memiliki berapa jantung?", choices: ["Satu", "Dua", "Tiga", "Empat"], answer: 2, explain: "Benar! Dua jantung mengalirkan darah ke insang dan satu ke seluruh tubuh." },
  { q: "Bambu termasuk kelompok tumbuhan apa?", choices: ["Pohon", "Rumput", "Pakis", "Lumut"], answer: 1, explain: "Bambu termasuk keluarga rumput-rumputan (Poaceae)." },
  { q: "Berapa lama cahaya Matahari kira-kira sampai ke Bumi?", choices: ["8 detik", "8 menit 20 detik", "1 jam", "1 hari"], answer: 1, explain: "Jarak rata-rata Matahari-Bumi membuat cahaya memerlukan sekitar 8 menit 20 detik." },
  { q: "Apa yang membantu akar mangrove melindungi pesisir?", choices: ["Menghasilkan salju", "Meredam gelombang dan menahan sedimen", "Menghentikan pasang surut", "Mengubah air laut jadi tawar"], answer: 1, explain: "Struktur akar mangrove membantu meredam energi gelombang dan menangkap sedimen." },
  { q: "Planet mana yang rotasinya sangat lambat hingga satu harinya lebih lama dari tahunnya?", choices: ["Mars", "Bumi", "Venus", "Jupiter"], answer: 2, explain: "Venus berotasi sangat lambat sehingga satu rotasi lebih lama daripada satu orbitnya." },
];

const MYSTERIES = [
  { clues: ["Aku mamalia laut", "Aku memakai ekolokasi untuk mengenali lingkungan", "Aku sering terlihat hidup berkelompok"], answer: "Lumba-lumba", emoji: "🐬", options: ["Lumba-lumba", "Penyu", "Hiu paus", "Penguin"], explain: "Lumba-lumba menggunakan bunyi dan gema untuk membantu menemukan mangsa serta memahami lingkungan." },
  { clues: ["Aku tumbuhan", "Daunku dapat menangkap serangga", "Aku tumbuh di lingkungan yang miskin unsur hara"], answer: "Kantong semar", emoji: "🌿", options: ["Kaktus", "Kantong semar", "Anggrek", "Pakis"], explain: "Kantong semar memiliki daun berbentuk kantong untuk menjebak serangga sebagai sumber nutrisi tambahan." },
  { clues: ["Aku fenomena alam", "Aku terjadi saat cahaya berinteraksi dengan tetesan air", "Aku biasanya tampak sebagai busur warna"], answer: "Pelangi", emoji: "🌈", options: ["Aurora", "Pelangi", "Halo Matahari", "Petir"], explain: "Pelangi terbentuk melalui pembiasan, pemantulan, dan penguraian cahaya di tetesan air." },
];

const CATEGORIES: Category[] = ["Semua", "Hewan", "Tumbuhan", "Bumi", "Antariksa", "Sains"];
const STORAGE_KEY = "bloom-wonder-progress-v1";
type Saved = { discovered: string[]; points: number; quizDone: number; mysteryDone: number; quizAwarded: boolean; mysteryAwarded: number[]; ecosystemAwarded: boolean };
const EMPTY: Saved = { discovered: [], points: 0, quizDone: 0, mysteryDone: 0, quizAwarded: false, mysteryAwarded: [], ecosystemAwarded: false };

function parseSaved(raw: string): Saved {
  try {
    if (raw) {
      const value = JSON.parse(raw) as Partial<Saved>;
      return { discovered: Array.isArray(value.discovered) ? value.discovered.filter((id): id is string => typeof id === "string" && FACTS.some((f) => f.id === id)) : [], points: Number.isFinite(value.points) ? Math.max(0, Number(value.points)) : 0, quizDone: Number.isFinite(value.quizDone) ? Math.max(0, Number(value.quizDone)) : 0, mysteryDone: Number.isFinite(value.mysteryDone) ? Math.max(0, Number(value.mysteryDone)) : 0, quizAwarded: value.quizAwarded === true, mysteryAwarded: Array.isArray(value.mysteryAwarded) ? value.mysteryAwarded.filter((n): n is number => Number.isInteger(n) && n >= 0 && n < MYSTERIES.length) : [], ecosystemAwarded: value.ecosystemAwarded === true };
    }
  } catch { /* data rusak: mulai dari kosong, data asli tidak ditimpa sampai ada perubahan */ }
  return EMPTY;
}

// Urutan tampil diacak tetap, agar jawaban rantai makanan tidak terbaca dari posisi tombol.
const ECO_ANSWER = ["🌱 Tumbuhan", "🐛 Serangga", "🐸 Katak", "🐍 Ular", "🦅 Elang"];
const ECO_CHOICES = [2, 4, 0, 3, 1].map((i) => ECO_ANSWER[i]);

export function WonderView() {
  const [category, setCategory] = useState<Category>("Semua");
  const [activeFact, setActiveFact] = useState<Fact | null>(null);
  const [saved, setSaved] = useStored(STORAGE_KEY, parseSaved);
  const [mode, setMode] = useState<"jelajah" | "animasi" | "kuis" | "tebak" | "ekosistem">("jelajah");
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [mysteryIndex, setMysteryIndex] = useState(0);
  const [mysteryChoice, setMysteryChoice] = useState<string | null>(null);
  const [ecosystem, setEcosystem] = useState<string[]>([]);
  const [ecoResult, setEcoResult] = useState(false);

  const filtered = useMemo(() => FACTS.filter((fact) => category === "Semua" || fact.category === category), [category]);
  const markDiscovered = (fact: Fact) => setSaved((old) => old.discovered.includes(fact.id) ? old : { ...old, discovered: [...old.discovered, fact.id], points: old.points + 5 });
  const answerQuiz = (choice: number) => {
    if (quizChoice !== null) return;
    setQuizChoice(choice);
    if (choice === QUIZ[quizIndex].answer) setQuizScore((score) => score + 1);
  };
  const nextQuiz = () => {
    if (quizIndex === QUIZ.length - 1) {
      setSaved((old) => ({ ...old, quizDone: old.quizDone + 1, quizAwarded: true, points: old.points + (old.quizAwarded ? 0 : quizScore * 5) }));
      setQuizIndex(0); setQuizChoice(null); setQuizScore(0); setMode("jelajah");
    } else { setQuizIndex((i) => i + 1); setQuizChoice(null); }
  };
  const answerMystery = (choice: string) => {
    if (mysteryChoice !== null) return;
    setMysteryChoice(choice);
    if (choice === MYSTERIES[mysteryIndex].answer) setSaved((old) => ({ ...old, mysteryDone: old.mysteryDone + 1, mysteryAwarded: old.mysteryAwarded.includes(mysteryIndex) ? old.mysteryAwarded : [...old.mysteryAwarded, mysteryIndex], points: old.points + (old.mysteryAwarded.includes(mysteryIndex) ? 0 : 10) }));
  };
  const nextMystery = () => { setMysteryIndex((i) => (i + 1) % MYSTERIES.length); setMysteryChoice(null); };
  const ecoValid = ecosystem.length === 5 && ecosystem.join("|") === ECO_ANSWER.join("|");

  return <div className="space-y-9">
    <section className="relative overflow-hidden rounded-[2rem] border border-moss-200 bg-gradient-to-br from-[#e7f2e3] via-[#f7f2df] to-[#e5eff5] p-6 sm:p-9">
      <div className="pointer-events-none absolute -right-8 -top-8 text-[9rem] opacity-20" aria-hidden="true">🌍</div>
      <div className="relative max-w-2xl">
        <p className="text-sm font-extrabold uppercase tracking-[.18em] text-moss-800">Ruang penemuan BLOOM</p>
        <h1 className="mt-2 text-4xl sm:text-5xl">Jelajah Keajaiban</h1>
        <p className="mt-3 text-lg text-ink-soft">Masuk ke dunia hewan, tumbuhan, bumi, antariksa, dan sains. Temukan fakta, pecahkan tantangan, lalu kumpulkan pengetahuan baru.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <div className="rounded-2xl border border-white/80 bg-white/75 px-4 py-2"><p className="text-xs font-bold text-ink-soft">Penemuan</p><p className="text-xl font-extrabold">{saved.discovered.length}/{FACTS.length}</p></div>
          <div className="rounded-2xl border border-white/80 bg-white/75 px-4 py-2"><p className="text-xs font-bold text-ink-soft">Poin jelajah</p><p className="text-xl font-extrabold">{saved.points} ✦</p></div>
          <div className="rounded-2xl border border-white/80 bg-white/75 px-4 py-2"><p className="text-xs font-bold text-ink-soft">Tantangan selesai</p><p className="text-xl font-extrabold">{saved.quizDone + saved.mysteryDone}</p></div>
        </div>
      </div>
      <div className="pointer-events-none absolute bottom-3 right-6 hidden items-end gap-2 sm:flex" aria-hidden="true"><span className="wonder-float text-5xl">🦋</span><span className="wonder-float-delayed text-6xl">🌿</span><span className="text-5xl">🐢</span></div>
    </section>

    <section aria-label="Pilih aktivitas" className="grid grid-cols-2 gap-2 sm:grid-cols-5">
      {[{ id: "jelajah", label: "Ensiklopedia", emoji: "📚", desc: "Baca dan temukan" }, { id: "animasi", label: "Materi Animasi", emoji: "🎞️", desc: "Lihat prosesnya" }, { id: "kuis", label: "Kuis Pengetahuan", emoji: "🧠", desc: "Uji pengetahuan" }, { id: "tebak", label: "Detektif Alam", emoji: "🔎", desc: "Tebak dari petunjuk" }, { id: "ekosistem", label: "Rangkai Ekosistem", emoji: "🌳", desc: "Susun rantai makanan" }].map((item) => <button key={item.id} type="button" onClick={() => setMode(item.id as typeof mode)} aria-pressed={mode === item.id} className={`min-h-28 rounded-2xl border-2 p-3 text-left transition hover:-translate-y-0.5 ${mode === item.id ? "border-moss-700 bg-moss-50 shadow-soft" : "border-line bg-paper hover:border-moss-300"}`}><span className="text-2xl">{item.emoji}</span><span className="mt-1 block font-extrabold">{item.label}</span><span className="block text-xs text-ink-soft">{item.desc}</span></button>)}
    </section>

    {mode === "jelajah" && <section>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-2xl sm:text-3xl">Peta pengetahuan</h2><p className="mt-1 text-ink-soft">Pilih topik yang membuatmu penasaran.</p></div><span className="text-sm font-bold text-moss-800">{filtered.length} fakta</span></div>
      <div className="mb-5 flex gap-2 overflow-x-auto pb-2" aria-label="Filter kategori">{CATEGORIES.map((item) => <button key={item} type="button" onClick={() => setCategory(item)} aria-pressed={category === item} className={`min-h-10 shrink-0 rounded-full border px-4 text-sm font-bold ${category === item ? "border-moss-700 bg-moss-700 text-white" : "border-line bg-paper text-ink-soft hover:border-moss-500"}`}>{item}</button>)}</div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{filtered.map((fact) => <button key={fact.id} type="button" onClick={() => { setActiveFact(fact); markDiscovered(fact); }} className="group min-h-52 rounded-3xl border border-line bg-paper p-5 text-left shadow-[0_5px_18px_-16px_rgba(43,42,51,.5)] transition hover:-translate-y-1 hover:border-moss-300 hover:shadow-soft"><div className="flex items-center justify-between"><span className={`grid h-14 w-14 place-items-center rounded-2xl text-3xl ${fact.color}`}>{fact.emoji}</span>{saved.discovered.includes(fact.id) ? <span className="rounded-full bg-moss-100 px-3 py-1 text-xs font-extrabold text-moss-800">✓ Ditemukan</span> : <span className="text-xs font-bold text-ink-soft">+5 poin</span>}</div><p className="mt-4 text-xs font-extrabold uppercase tracking-wider text-moss-700">{fact.category}</p><h3 className="mt-1 text-xl">{fact.title}</h3><p className="mt-2 line-clamp-2 text-sm text-ink-soft">{fact.fact}</p><span className="mt-4 inline-block text-sm font-extrabold text-moss-800">Buka penemuan →</span></button>)}</div>
    </section>}

    {mode === "animasi" && <AnimatedLessons />}

    {mode === "kuis" && <section className="mx-auto max-w-2xl rounded-[2rem] border border-line bg-paper p-5 shadow-soft sm:p-8"><div className="flex items-center justify-between text-sm font-bold text-ink-soft"><span>Tantangan fakta</span><span>Soal {quizIndex + 1} dari {QUIZ.length}</span></div><div className="mt-3 h-2 rounded-full bg-moss-100"><div className="h-2 rounded-full bg-moss-600 transition-all" style={{ width: `${((quizIndex + 1) / QUIZ.length) * 100}%` }} /></div><p className="mt-8 text-center text-5xl">🧠</p><h2 className="mt-4 text-center text-2xl">{QUIZ[quizIndex].q}</h2><div className="mt-6 grid gap-3 sm:grid-cols-2">{QUIZ[quizIndex].choices.map((choice, i) => <button key={choice} type="button" disabled={quizChoice !== null} onClick={() => answerQuiz(i)} className={`min-h-14 rounded-2xl border-2 px-4 text-left font-bold disabled:cursor-default ${quizChoice === i ? i === QUIZ[quizIndex].answer ? "border-moss-700 bg-moss-100" : "border-blush-500 bg-blush-100" : quizChoice !== null && i === QUIZ[quizIndex].answer ? "border-moss-700 bg-moss-50" : "border-line hover:border-moss-400"}`}>{choice}</button>)}</div>{quizChoice !== null && <div className="mt-5 rounded-2xl bg-moss-50 p-4" aria-live="polite"><p className="font-extrabold">{quizChoice === QUIZ[quizIndex].answer ? "Tepat sekali! ✨" : "Belum tepat, yuk pelajari."}</p><p className="mt-1 text-sm text-ink-soft">{QUIZ[quizIndex].explain}</p><button type="button" onClick={nextQuiz} className="mt-4 rounded-full bg-moss-700 px-5 py-2 font-bold text-white">{quizIndex === QUIZ.length - 1 ? "Selesaikan tantangan" : "Soal berikutnya →"}</button></div>}</section>}

    {mode === "tebak" && <section className="mx-auto max-w-2xl rounded-[2rem] border border-line bg-paper p-5 shadow-soft sm:p-8"><div className="flex items-center justify-between"><p className="text-sm font-extrabold uppercase tracking-wider text-moss-700">Detektif alam</p><span className="text-sm text-ink-soft">Misteri {mysteryIndex + 1}/{MYSTERIES.length}</span></div><div className="my-6 rounded-3xl bg-gradient-to-br from-sky-50 to-moss-50 p-6"><p className="text-center text-5xl">🕵️</p><h2 className="mt-3 text-center text-2xl">Siapa aku?</h2><ul className="mx-auto mt-5 max-w-md list-inside list-disc space-y-2 text-ink-soft">{MYSTERIES[mysteryIndex].clues.map((clue) => <li key={clue}>{clue}</li>)}</ul></div><div className="grid grid-cols-2 gap-3">{MYSTERIES[mysteryIndex].options.map((option) => <button key={option} type="button" disabled={mysteryChoice !== null} onClick={() => answerMystery(option)} className={`min-h-14 rounded-2xl border-2 px-3 font-bold ${mysteryChoice === option ? option === MYSTERIES[mysteryIndex].answer ? "border-moss-700 bg-moss-100" : "border-blush-500 bg-blush-100" : mysteryChoice !== null && option === MYSTERIES[mysteryIndex].answer ? "border-moss-700 bg-moss-50" : "border-line hover:border-moss-400"}`}>{option}</button>)}</div>{mysteryChoice && <div className="mt-5 rounded-2xl bg-moss-50 p-4" aria-live="polite"><p className="font-extrabold">{mysteryChoice === MYSTERIES[mysteryIndex].answer ? saved.mysteryAwarded.includes(mysteryIndex) ? "Kasus terpecahkan!" : "Kasus terpecahkan! +10 poin" : `Jawabannya: ${MYSTERIES[mysteryIndex].answer}`}</p><p className="mt-1 text-sm text-ink-soft">{MYSTERIES[mysteryIndex].explain}</p><button type="button" onClick={nextMystery} className="mt-4 rounded-full bg-moss-700 px-5 py-2 font-bold text-white">Misteri berikutnya →</button></div>}</section>}

    {mode === "ekosistem" && <section className="mx-auto max-w-3xl rounded-[2rem] border border-line bg-paper p-5 shadow-soft sm:p-8"><p className="text-sm font-extrabold uppercase tracking-wider text-moss-700">Tantangan keseimbangan alam</p><h2 className="mt-2 text-2xl">Susun rantai makanan sederhana</h2><p className="mt-2 text-ink-soft">Pilih urutan dari sumber energi hingga pemangsa puncak. Ketuk satu per satu sesuai urutan yang menurutmu benar.</p><div className="mt-6 grid gap-2 sm:grid-cols-5">{ECO_CHOICES.map((item) => <button key={item} type="button" disabled={ecosystem.includes(item) || ecoResult} onClick={() => setEcosystem((old) => [...old, item])} className={`min-h-24 rounded-2xl border-2 p-3 text-center font-bold transition ${ecosystem.includes(item) ? "border-moss-500 bg-moss-50 opacity-70" : "border-line hover:border-moss-400"}`}><span className="block text-2xl">{item.split(" ")[0]}</span><span className="mt-1 block text-sm">{item.split(" ").slice(1).join(" ")}</span></button>)}</div><div className="mt-5 rounded-2xl bg-cream p-4"><p className="text-sm font-bold text-ink-soft">Urutan pilihanmu</p><div className="mt-2 flex min-h-12 flex-wrap items-center gap-2">{ecosystem.length ? ecosystem.map((item, i) => <span key={item} className="rounded-full bg-white px-3 py-1 text-sm font-bold">{i + 1}. {item}</span>) : <span className="text-sm text-ink-soft">Belum ada pilihan.</span>}</div></div>{ecoResult ? <div className="mt-4 rounded-2xl bg-moss-50 p-4"><p className="font-extrabold">{ecoValid ? "Ekosistem tersusun dengan tepat! 🌱" : "Coba amati kembali urutannya."}</p><p className="mt-1 text-sm text-ink-soft">Tumbuhan menjadi produsen, serangga memakannya, lalu katak, ular, dan elang berada pada tingkat konsumen berikutnya. Rantai makanan nyata biasanya lebih kompleks dan saling terhubung.</p><button type="button" onClick={() => { setEcosystem([]); setEcoResult(false); }} className="mt-4 rounded-full bg-moss-700 px-5 py-2 font-bold text-white">Main lagi</button></div> : <div className="mt-4 flex flex-wrap gap-3"><button type="button" disabled={ecosystem.length !== 5} onClick={() => { setEcoResult(true); if (ecoValid) setSaved((old) => ({ ...old, ecosystemAwarded: true, points: old.points + (old.ecosystemAwarded ? 0 : 10) })); }} className="min-h-11 rounded-full bg-moss-700 px-5 font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">Periksa urutan</button><button type="button" onClick={() => setEcosystem([])} className="min-h-11 rounded-full border border-line px-5 font-bold">Ulangi</button></div>}</section>}

    <section className="rounded-3xl border border-line bg-[#f8f3e8] p-5 sm:p-6"><div className="flex items-start gap-3"><span className="text-2xl">💡</span><div><h2 className="text-lg">Belajar tanpa terburu-buru</h2><p className="mt-1 text-sm text-ink-soft">Poin dan koleksi hanya untuk memotivasi rasa ingin tahu. Fakta diringkas untuk pembelajaran umum; beberapa fenomena memiliki pengecualian menurut spesies dan kondisi alam. Selalu utamakan sumber ilmiah tepercaya untuk penelitian lebih lanjut.</p><Link href="/arcade" className="mt-3 inline-block font-extrabold text-moss-800 underline underline-offset-4">Lihat permainan fokus lainnya →</Link></div></div></section>

    {activeFact && <dialog ref={(el) => { if (el && !el.open) el.showModal(); }} onClose={() => setActiveFact(null)} onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }} aria-labelledby="fact-title" className="m-auto w-[calc(100%-2rem)] max-w-lg bg-transparent p-0 text-ink backdrop:bg-ink/45"><div className="rise rounded-[2rem] border border-line bg-paper p-6 shadow-lift"><div className="flex items-start justify-between gap-4"><span className={`grid h-16 w-16 place-items-center rounded-2xl text-4xl ${activeFact.color}`}>{activeFact.emoji}</span><button type="button" onClick={(event) => event.currentTarget.closest("dialog")?.close()} aria-label="Tutup fakta" className="grid h-11 w-11 place-items-center rounded-full border border-line text-xl">×</button></div><p className="mt-5 text-xs font-extrabold uppercase tracking-wider text-moss-700">{activeFact.category} · Penemuan baru</p><h2 id="fact-title" className="mt-1 text-3xl">{activeFact.title}</h2><p className="mt-4 text-lg">{activeFact.fact}</p><div className="mt-4 rounded-2xl bg-cream p-4"><p className="text-sm font-extrabold">Cari tahu lebih jauh</p><p className="mt-1 text-sm text-ink-soft">{activeFact.detail}</p></div><button type="button" onClick={(event) => event.currentTarget.closest("dialog")?.close()} className="mt-5 min-h-12 w-full rounded-full bg-moss-700 px-5 font-bold text-white">Kembali menjelajah</button></div></dialog>}
  </div>;
}
