"use client";

import Link from "next/link";
import { useBloom } from "@/lib/store";
import { burstAt } from "@/lib/fx";
import { ARCADE_KEY, addArcadeRun, arcadeXpForRun, parseArcadeProgress, type GameId, type RecordRun } from "@/lib/arcade";
import { useStored } from "@/lib/useStored";
import { useCallback, useEffect, useRef, useState } from "react";

type Phase = "intro" | "countdown" | "play" | "paused" | "result";
const PERMAINANS: { id: GameId; name: string; category: string; desc: string; icon: string; tone: string }[] = [
  { id: "focus", name: "Sasaran Fokus", category: "Fokus dan Perhatian", desc: "Temukan bunga sasaran, abaikan daun dan hindari distraksi.", icon: "◎", tone: "mint" },
  { id: "reaction", name: "Uji Reaksi", category: "Reaksi dan Refleks", desc: "Tunggu sinyal, lalu respons secepat dan setepat mungkin.", icon: "↯", tone: "blue" },
  { id: "logic", name: "Teka-teki Logika", category: "Penalaran Logis", desc: "Pecahkan pola angka dengan tingkat kesulitan bertahap.", icon: "◇", tone: "lavender" },
];
const LEGACY_PERMAINANS = [
  { slug: "game-tukar-cepat", name: "Tukar Cepat", desc: "Pilih respons sehat saat dorongan muncul.", world: "Hutan Pikiran", icon: "⇄" },
  { slug: "game-bintang-jatuh", name: "Bintang Jatuh", desc: "Tangkap bintang dan abaikan distraksi.", world: "Kerajaan Fokus", icon: "✦" },
  { slug: "game-napas-bintang", name: "Napas Bintang", desc: "Latihan napas dengan ritme yang tenang.", world: "Negeri Istirahat", icon: "☾" },
  { slug: "game-pasangan-kartu", name: "Pasangan Kartu", desc: "Cocokkan kartu belajarmu sendiri.", world: "Akademi Pengetahuan", icon: "▦" },
  { slug: "game-sortir-nilai", name: "Sortir Nilai", desc: "Temukan nilai yang paling penting bagimu.", world: "Pulau Kompas Hidup", icon: "◇" },
];
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const rand = (n: number) => Math.floor(Math.random() * n);
type Difficulty = "Mudah" | "Menengah" | "Sulit";
type Puzzle = { q: string; options: number[]; answer: number; why: string };

/** Soal pola baru tiap main, jadi jawabannya tidak bisa dihafal. */
function makePuzzle(level: Difficulty): Puzzle {
  const start = 2 + rand(8);
  const step = 2 + rand(level === "Mudah" ? 4 : 6);
  const n = [0, 1, 2, 3, 4];
  const [seq, why] =
    level === "Mudah"
      ? [n.map((i) => start + i * step), `Setiap langkah bertambah ${step}.`]
      : level === "Menengah"
        ? rand(2)
          ? [n.map((i) => start * 2 ** i), "Setiap angka dikali 2."]
          : [n.map((i) => start + (step * i * (i + 1)) / 2), `Selisihnya naik ${step} tiap langkah.`]
        : rand(2)
          ? [n.reduce<number[]>((a, i) => [...a, i ? a[i - 1] * 2 + step : start], []), `Dikali 2 lalu ditambah ${step}.`]
          : [n.reduce<number[]>((a, i) => [...a, i > 1 ? a[i - 1] + a[i - 2] : start + i * step], []), "Jumlah dua angka sebelumnya."];
  const answer = seq[4];
  const options = new Set([answer]);
  while (options.size < 4) options.add(Math.max(0, answer + (rand(2) ? 1 : -1) * (1 + rand(step + 3))));
  return { q: `${seq.slice(0, 4).join(" · ")} · ?`, options: [...options].sort((x, y) => x - y), answer, why };
}

export function ArcadeView() {
  const { state: bloomState } = useBloom();
  const gamificationEnabled = bloomState.settings.gamification;
  const [progress, setProgress, ready] = useStored(ARCADE_KEY, parseArcadeProgress);
  const [game, setGame] = useState<GameId | null>(null);
  const [phase, setPhase] = useState<Phase>("intro");
  const [countdown, setCountdown] = useState(3);
  const [score, setScore] = useState(0);
  const [remaining, setRemaining] = useState(60);
  const [target, setTarget] = useState(0);
  const [distractors, setDistractors] = useState<number[]>([]);
  const [hits, setHits] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [combo, setCombo] = useState(0);
  const [difficulty, setDifficulty] = useState<Difficulty>("Mudah");
  const [question, setQuestion] = useState(0);
  const [puzzles, setPuzzles] = useState<Puzzle[]>([]);
  const [answer, setAnswer] = useState<number | null>(null);
  const [feedback, setFeedback] = useState("");
  const [reaction, setReaction] = useState<"wait" | "go" | "false">("wait");
  const [reactionTimes, setReactionTimes] = useState<number[]>([]);
  const [falseStarts, setFalseStarts] = useState(0);
  const [sound, setSound] = useState(false);
  const [lastEarnedXp, setLastEarnedXp] = useState(0);
  const interval = useRef<ReturnType<typeof setInterval> | null>(null);
  const spawnInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reactionStart = useRef(0);
  const saved = useRef(false);
  const audio = useRef<AudioContext | null>(null);

  const clearTimers = useCallback(() => {
    if (interval.current) clearInterval(interval.current);
    if (spawnInterval.current) clearInterval(spawnInterval.current);
    if (timeout.current) clearTimeout(timeout.current);
    interval.current = null; spawnInterval.current = null; timeout.current = null;
  }, []);
  const tone = useCallback((frequency: number) => {
    if (!sound || typeof window === "undefined") return;
    try {
      const Ctx = window.AudioContext;
      if (!Ctx) return;
      audio.current ??= new Ctx();
      const oscillator = audio.current.createOscillator();
      const gain = audio.current.createGain();
      oscillator.frequency.value = frequency; gain.gain.setValueAtTime(0.06, audio.current.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audio.current.currentTime + 0.12);
      oscillator.connect(gain); gain.connect(audio.current.destination); oscillator.start(); oscillator.stop(audio.current.currentTime + 0.12);
    } catch { /* audio is optional */ }
  }, [sound]);

  useEffect(() => () => { clearTimers(); void audio.current?.close(); }, [clearTimers]);

  const spawnFocusBoard = useCallback(() => {
    const t = rand(12); const d = new Set<number>();
    while (d.size < 2) { const n = rand(12); if (n !== t) d.add(n); }
    setTarget(t); setDistractors([...d]);
  }, []);
  const start = (id: GameId) => {
    clearTimers(); saved.current = false; setGame(id); setPhase("countdown"); setCountdown(3);
    setScore(0); setRemaining(60); setHits(0); setAttempts(0); setCombo(0); setQuestion(0); setAnswer(null); setFeedback("");
    setReaction("wait"); setReactionTimes([]); setFalseStarts(0); spawnFocusBoard();
    setPuzzles(Array.from({ length: 5 }, () => makePuzzle(difficulty)));
  };
  useEffect(() => {
    if (phase !== "countdown") return;
    timeout.current = setTimeout(() => { if (countdown <= 1) setPhase("play"); setCountdown(countdown - 1); }, 1000);
    return clearTimers;
  }, [phase, countdown, clearTimers]);

  const scheduleReaction = useCallback(() => {
    timeout.current = setTimeout(() => { setReaction("go"); reactionStart.current = performance.now(); tone(740); }, 1100 + rand(2600));
  }, [tone]);
  useEffect(() => {
    if (phase !== "play" || game !== "focus") return;
    interval.current = setInterval(() => setRemaining((v) => Math.max(0, v - 1)), 1000);
    return () => { if (interval.current) clearInterval(interval.current); interval.current = null; };
  }, [phase, game, clearTimers]);
  if (phase === "play" && game === "focus" && remaining === 0) setPhase("result");
  useEffect(() => {
    if (phase !== "play" || game !== "focus") return;
    // Target refresh accelerates gradually as the round progresses without resetting the game clock.
    spawnInterval.current = setInterval(spawnFocusBoard, Math.max(650, 1800 - hits * 30));
    return () => { if (spawnInterval.current) clearInterval(spawnInterval.current); spawnInterval.current = null; };
  }, [phase, game, spawnFocusBoard, hits]);
  useEffect(() => {
    if (phase !== "play" || game !== "reaction") return;
    if (reactionTimes.length >= 5) return;
    scheduleReaction();
    return clearTimers;
  }, [phase, game, reactionTimes.length, scheduleReaction, clearTimers]);

  const finishRun = useCallback(() => {
    if (!game || saved.current) return;
    saved.current = true;
    const reactionAvg = reactionTimes.length ? Math.round(reactionTimes.reduce((a, b) => a + b, 0) / reactionTimes.length) : 0;
    const reactionVariation = reactionTimes.length ? Math.round(Math.sqrt(reactionTimes.reduce((sum, value) => sum + (value - reactionAvg) ** 2, 0) / reactionTimes.length)) : 0;
    const finalScore = game === "reaction" ? Math.max(0, 1000 - reactionAvg) : score;
    const oldBest = progress.best[game];
    // XP hanya untuk rekor baru; replay dengan skor sama/rendah tidak menghasilkan XP.
    const xp = arcadeXpForRun(finalScore, oldBest, gamificationEnabled);
    const detail = game === "focus" ? `${hits} target tepat · ${attempts ? Math.round((hits / attempts) * 100) : 0}% akurasi` : game === "reaction" ? `${reactionAvg} ms rata-rata · variasi ±${reactionVariation} ms · ${falseStarts} terlalu cepat` : `${Math.round(score / 20)} dari 5 jawaban benar · ${difficulty}`;
    const run: RecordRun = { id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, game, score: finalScore, xp, date: today(), detail };
    setLastEarnedXp(xp);
    setProgress((p) => addArcadeRun(p, run));
  }, [game, reactionTimes, score, progress.best, hits, attempts, falseStarts, difficulty, gamificationEnabled, setProgress]);
  useEffect(() => { if (phase === "result") finishRun(); }, [phase, finishRun]);

  const tapFocus = (index: number) => {
    if (phase !== "play") return;
    setAttempts((n) => n + 1);
    if (index === target) {
      setHits((n) => n + 1); setCombo((n) => n + 1); setScore((n) => n + 10 + Math.min(combo, 10)); tone(880);
    } else {
      setCombo(0); if (distractors.includes(index)) { setScore((n) => Math.max(0, n - 5)); tone(180); }
    }
    spawnFocusBoard();
  };
  const tapReaction = () => {
    if (phase !== "play") return;
    if (reaction === "wait") {
      setFalseStarts((n) => n + 1); setReaction("false"); tone(180);
      clearTimers(); timeout.current = setTimeout(() => { setReaction("wait"); scheduleReaction(); }, 750);
      return;
    }
    if (reaction === "go") {
      const ms = Math.max(0, Math.round(performance.now() - reactionStart.current));
      setReactionTimes((times) => [...times, ms]); setReaction("wait"); tone(880);
      if (reactionTimes.length >= 4) setPhase("result"); else setFeedback(`Ronde ${reactionTimes.length + 1}: ${ms} ms`);
    }
  };
  const answerQuestion = (value: number) => {
    if (answer !== null) return;
    const q = puzzles[question]; const correct = value === q.answer;
    setAnswer(value); setScore((n) => n + (correct ? 20 : 0)); setFeedback(`${correct ? "Tepat. " : "Belum tepat. "}${q.why}`); tone(correct ? 880 : 180);
  };
  const nextQuestion = () => {
    if (question >= 4) setPhase("result");
    else { setQuestion((n) => n + 1); setAnswer(null); setFeedback(""); }
  };
  const pause = () => { clearTimers(); setReaction("wait"); setPhase("paused"); };
  const resume = () => { setPhase("play"); };
  const leave = () => { clearTimers(); setGame(null); setPhase("intro"); };
  const avgReaction = reactionTimes.length ? Math.round(reactionTimes.reduce((a, b) => a + b, 0) / reactionTimes.length) : null;
  const reactionVariation = reactionTimes.length && avgReaction !== null ? Math.round(Math.sqrt(reactionTimes.reduce((sum, value) => sum + (value - avgReaction) ** 2, 0) / reactionTimes.length)) : null;
  const level = Math.floor(progress.xp / 250) + 1;
  const currentQuestion = game === "logic" ? puzzles[question] : null;
  const todayRuns = [...progress.runs, ...progress.archive].filter((r) => r.date === today());
  const dailyCount = new Set(todayRuns.map((r) => r.game)).size;
  const recent = [...progress.runs, ...progress.archive].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).slice(0, 5);
  const gameTitle = (id: string) => PERMAINANS.find((g) => g.id === id)?.name ?? (id === "memory" ? "Pasangan Kartu (arsip)" : id === "numbers" ? "Urutan Angka (arsip)" : id);

  if (!ready) return <div className="py-16 text-center text-ink-soft" role="status">Menyiapkan permainan…</div>;
  if (game) return <section className="mx-auto max-w-3xl rise">
    <button type="button" onClick={leave} className="mb-5 text-sm font-bold text-moss-800">← Kembali ke permainan</button>
    <div className="rounded-[2rem] border border-line bg-paper p-5 shadow-soft sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-extrabold uppercase tracking-widest text-moss-700">PERMAINAN BLOOM</p><h1 className="mt-1 text-3xl">{PERMAINANS.find((g) => g.id === game)?.name}</h1></div><button type="button" aria-pressed={sound} onClick={() => setSound((v) => !v)} className="rounded-full border border-line px-4 py-2 text-sm font-bold">Suara {sound ? "Aktif" : "Mati"}</button></div>
      {phase === "intro" && <div className="py-10 text-center"><div className="text-6xl">{PERMAINANS.find((g) => g.id === game)?.icon}</div><p className="mx-auto my-5 max-w-md text-ink-soft">{PERMAINANS.find((g) => g.id === game)?.desc}</p>{game === "logic" && <div className="mb-5 flex justify-center gap-2">{(["Mudah", "Menengah", "Sulit"] as const).map((d) => <button type="button" key={d} onClick={() => setDifficulty(d)} aria-pressed={difficulty === d} className={`rounded-full border px-4 py-2 text-sm font-bold ${difficulty === d ? "border-moss-700 bg-moss-100 text-moss-800" : "border-line"}`}>{d}</button>)}</div>}<button type="button" onClick={() => start(game)} className="rounded-full bg-moss-700 px-8 py-3 font-bold text-white">Mulai permainan</button></div>}
      {phase === "countdown" && <div className="grid min-h-72 place-items-center" aria-live="polite"><div className="text-center"><p className="text-sm font-bold uppercase tracking-widest text-ink-soft">Bersiap</p><p className="font-display text-8xl text-moss-700">{countdown || "Mulai!"}</p></div></div>}
      {phase === "play" && <div className="mt-7">
        {game === "focus" && <><div className="mb-4 flex flex-wrap justify-between gap-2 text-sm font-bold"><span>Skor {score}</span><span>Rangkaian {combo}</span><span>{remaining} detik</span></div><p className="mb-4 text-center text-ink-soft">Ketuk bunga sasaran. Hindari simbol pengganggu; daun tidak menambah skor.</p><div className="grid grid-cols-3 gap-3 sm:grid-cols-4">{Array.from({ length: 12 }, (_, i) => <button type="button" key={i} aria-label={i === target ? "Target bunga" : distractors.includes(i) ? "Distraktor" : "Daun"} onClick={(e) => { if (i === target) burstAt(e.currentTarget, "#e4a64b"); tapFocus(i); }} className={`grid aspect-square min-h-16 place-items-center rounded-2xl border text-3xl transition active:scale-95 ${i === target ? "border-sun-300 bg-sun-100" : distractors.includes(i) ? "border-blush-200 bg-blush-50" : "border-line bg-cream hover:bg-moss-50"}`}>{i === target ? "✿" : distractors.includes(i) ? "✦" : "❧"}</button>)}</div><div className="mt-4 h-2 rounded-full bg-moss-100"><div className="h-2 rounded-full bg-moss-600 transition-[width]" style={{ width: `${(remaining / 60) * 100}%` }} /></div><p className="mt-2 text-center text-xs text-ink-soft">Akurasi {attempts ? Math.round((hits / attempts) * 100) : 100}% · Target tepat {hits}</p></>}
        {game === "reaction" && <><div className="mb-4 flex justify-between text-sm font-bold"><span>Ronde {reactionTimes.length + 1}/5</span><span>Terlalu cepat {falseStarts}</span></div><button type="button" onClick={tapReaction} className={`grid min-h-72 w-full place-items-center rounded-3xl p-6 text-center text-2xl font-extrabold text-white transition active:scale-[.99] ${reaction === "go" ? "bg-moss-700" : reaction === "false" ? "bg-blush-600" : "bg-ink"}`} aria-live="assertive">{reaction === "go" ? "KETUK SEKARANG!" : reaction === "false" ? "TERLALU CEPAT — TUNGGU" : "TUNGGU SINYAL…"}</button>{feedback && <p className="mt-3 text-center text-sm text-ink-soft" aria-live="polite">{feedback}</p>}<p className="mt-3 text-center text-xs text-ink-soft">Rata-rata sementara: {avgReaction ?? "—"} ms</p></>}
        {game === "logic" && currentQuestion && <div className="mx-auto max-w-xl"><div className="mb-4 flex justify-between text-sm font-bold"><span>Soal {question + 1}/5</span><span>{difficulty}</span></div><div className="my-6 rounded-2xl bg-cream p-7 text-center"><p className="font-display text-3xl font-bold tracking-wide sm:text-4xl">{currentQuestion.q}</p><p className="mt-2 text-sm text-ink-soft">Pilih angka berikutnya</p></div><div className="grid grid-cols-2 gap-3">{currentQuestion.options.map((v) => <button type="button" key={v} disabled={answer !== null} onClick={() => answerQuestion(v)} className={`min-h-14 rounded-2xl border-2 font-bold disabled:cursor-default ${answer === v ? "border-moss-700 bg-moss-100" : "border-line bg-paper hover:border-moss-500"}`}>{v}</button>)}</div>{feedback && <div className="mt-4 rounded-2xl bg-moss-50 p-4" aria-live="polite"><p>{feedback}</p><button type="button" onClick={nextQuestion} className="mt-3 font-bold text-moss-800">{question === 4 ? "Lihat hasil" : "Soal berikutnya →"}</button></div>}</div>}
        {game !== "logic" && <button type="button" onClick={pause} className="mt-5 rounded-full border border-line px-5 py-2 font-bold">Jeda</button>}
      </div>}
      {phase === "paused" && <div className="py-16 text-center"><h2 className="text-3xl">Permainan dijeda</h2><p className="my-4 text-ink-soft">Ambil jeda. Waktu permainan berhenti sementara.</p><button type="button" onClick={resume} className="rounded-full bg-moss-700 px-7 py-3 font-bold text-white">Lanjutkan</button></div>}
      {phase === "result" && <div className="py-10 text-center"><div className="text-6xl">✿</div><h2 className="mt-4 text-3xl">Sesi selesai</h2><p className="mt-2 text-ink-soft">{game === "reaction" ? "Rata-rata waktu reaksi" : "Skor akhir"}</p><p className="font-display text-6xl font-bold text-moss-700">{game === "reaction" ? `${avgReaction ?? 0} ms` : score}</p><p className="mt-3 text-sm text-ink-soft">{game === "focus" ? `${hits} target tepat dari ${attempts} sentuhan (${attempts ? Math.round((hits / attempts) * 100) : 0}% akurasi).` : game === "reaction" ? `${reactionTimes.length} ronde · variasi ±${reactionVariation ?? 0} ms · ${falseStarts} terlalu cepat.` : `${Math.round(score / 20)} dari 5 jawaban benar pada tingkat ${difficulty}.`}</p><p className="mt-4 font-bold text-sun-700">{gamificationEnabled ? `XP untuk rekor baru: +${lastEarnedXp}${lastEarnedXp === 0 ? " · Rekor pribadi belum terlampaui; tidak ada XP tambahan." : ""}` : "Gamifikasi nonaktif · hasil tetap masuk riwayat."}</p><div className="mt-6 flex flex-wrap justify-center gap-3"><button type="button" onClick={() => start(game)} className="rounded-full bg-moss-700 px-6 py-3 font-bold text-white">Main lagi</button><button type="button" onClick={leave} className="rounded-full border border-line px-6 py-3 font-bold">Kembali ke permainan</button></div></div>}
    </div>
  </section>;

  return <div className="space-y-8 rise">
    <section className="flex flex-col justify-between gap-5 rounded-[2rem] border border-line bg-paper p-6 shadow-soft sm:flex-row sm:items-end sm:p-9"><div><p className="text-xs font-extrabold uppercase tracking-[.2em] text-moss-700">BERMAIN · BELAJAR · BERTUMBUH</p><h1 className="mt-2 text-4xl sm:text-5xl">PERMAINAN BLOOM</h1><p className="mt-3 max-w-xl text-ink-soft">Ruang bermain untuk melatih fokus, refleks, logika, dan kebiasaan belajar. Main dengan ritmemu sendiri.</p></div><div className="rounded-2xl bg-moss-50 px-6 py-4 sm:min-w-40"><p className="text-sm font-bold text-moss-800">{gamificationEnabled ? "TOTAL POIN XP" : "GAMIFIKASI NONAKTIF"}</p><p className="font-display text-4xl font-bold">{gamificationEnabled ? progress.xp : "—"}</p><p className="text-sm text-ink-soft">{gamificationEnabled ? `Level ${level}` : "Skor dan riwayat tetap tersedia."}</p></div></section>
    <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[{ k: "Total permainan", v: progress.runs.length + progress.archive.length }, { k: "Level pemain", v: gamificationEnabled ? level : "—" }, { k: "Jenis permainan dicoba", v: new Set([...progress.runs, ...progress.archive].map((r) => r.game)).size }, { k: "XP hari ini", v: gamificationEnabled ? todayRuns.reduce((sum, r) => sum + r.xp, 0) : "—" }].map((s) => <div key={s.k} className="rounded-2xl border border-line bg-paper p-4"><p className="font-display text-3xl font-bold">{s.v}</p><p className="text-sm text-ink-soft">{s.k}</p></div>)}</section>
    <section className="flex flex-col gap-3 rounded-2xl border border-sun-300 bg-[#fff9eb] p-5 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs font-extrabold uppercase tracking-widest text-sun-700">TANTANGAN HARIAN · {today()}</p><h2 className="mt-1 text-2xl">Coba dua jenis permainan</h2><p className="text-sm text-ink-soft">Tidak ada penalti jika dilewati. Tantangan diperbarui setiap hari.</p></div><span className="rounded-full bg-white px-4 py-2 text-sm font-bold">{Math.min(dailyCount, 2)}/2 selesai</span></section>
    <Link href="/psikotes" className="lift flex items-center gap-4 rounded-3xl border border-dusk-300 bg-dusk-100 p-5"><span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-2xl bg-paper font-display text-xl font-bold text-dusk-700">IQ</span><span className="min-w-0 flex-1"><span className="block font-display text-2xl font-bold">Psikotes &amp; Tes IQ</span><span className="block text-sm text-ink-soft">Angka, kata, logika, dan gambar. Lengkap dengan pembahasan.</span></span><span className="font-bold text-dusk-700">Buka →</span></Link>
    <section><div className="mb-4"><p className="text-xs font-extrabold uppercase tracking-widest text-moss-700">PERMAINAN BARU</p><h2 className="mt-1 text-3xl">Pilih tantanganmu</h2></div><div className="grid gap-4 md:grid-cols-2">{PERMAINANS.map((g) => <article key={g.id} className="group flex min-w-0 gap-4 rounded-3xl border border-line bg-paper p-5 transition duration-200 hover:-translate-y-1 hover:shadow-lift"><div className={`grid h-16 w-16 shrink-0 place-items-center rounded-2xl text-3xl ${g.tone === "mint" ? "bg-moss-100" : g.tone === "lavender" ? "bg-dusk-100" : "bg-sky-100"}`}>{g.icon}</div><div className="min-w-0 flex-1"><p className="text-xs font-extrabold uppercase tracking-wider text-moss-700">{g.category}</p><h3 className="mt-1 text-2xl">{g.name}</h3><p className="mt-1 text-sm text-ink-soft">{g.desc}</p><div className="mt-4 flex flex-wrap items-center justify-between gap-3"><span className="text-xs font-bold text-ink-soft">Rekor terbaik: {progress.best[g.id] ?? "—"}</span><button type="button" onClick={() => { setGame(g.id); setPhase("intro"); }} className="rounded-full bg-moss-700 px-5 py-2 text-sm font-bold text-white transition hover:bg-moss-800 active:scale-95">Main →</button></div></div></article>)}</div></section>
    <section><div className="mb-4"><p className="text-xs font-extrabold uppercase tracking-widest text-moss-700">PERMAINAN FAVORIT BLOOM</p><h2 className="mt-1 text-3xl">Lima permainan awal</h2><p className="mt-2 max-w-xl text-sm text-ink-soft">Permainan yang sudah ada tetap dipertahankan dan dapat dimainkan dari dunia masing-masing.</p></div><div className="grid gap-3 sm:grid-cols-2">{LEGACY_PERMAINANS.map((g) => <Link key={g.slug} href={`/tools/${g.slug}`} className="flex min-w-0 items-center gap-4 rounded-2xl border border-line bg-paper p-4 transition hover:border-moss-400 hover:bg-moss-50"><span className="grid size-12 shrink-0 place-items-center rounded-xl bg-cream text-2xl">{g.icon}</span><span className="min-w-0 flex-1"><span className="block font-bold">{g.name}</span><span className="block text-xs text-ink-soft">{g.world} · {g.desc}</span></span><span className="font-bold text-moss-800">Main →</span></Link>)}</div></section>
    <section className="grid gap-5 md:grid-cols-2"><div className="rounded-3xl border border-line bg-paper p-5"><h2 className="text-2xl">Pencapaian</h2><div className="mt-4 space-y-3">{[{ title: "Mekar Pertama", desc: "Selesaikan permainan pertamamu", ok: progress.runs.length >= 1 }, { title: "Penjelajah", desc: "Coba ketiga permainan baru", ok: new Set(progress.runs.map((r) => r.game)).size >= 3 }, { title: "Rekor Pribadi", desc: "Tingkatkan rekor pada permainan apa pun", ok: progress.runs.some((r) => r.xp > 0) }].map((a) => <div key={a.title} className="flex items-center gap-3"><span className={`grid size-9 place-items-center rounded-full ${a.ok ? "bg-moss-100 text-moss-800" : "bg-cream text-ink-soft"}`}>{a.ok ? "✓" : "·"}</span><div><p className="font-bold">{a.title}</p><p className="text-xs text-ink-soft">{a.desc}</p></div></div>)}</div></div><div className="rounded-3xl border border-line bg-paper p-5"><h2 className="text-2xl">Riwayat permainan</h2>{recent.length ? <div className="mt-4 space-y-3">{recent.map((r) => <div key={r.id} className="flex items-center justify-between gap-3 border-b border-line pb-3 last:border-0"><div className="min-w-0"><p className="font-bold">{gameTitle(r.game)}</p><p className="text-xs text-ink-soft">{r.date} · {r.detail}</p></div><span className="shrink-0 text-sm font-extrabold text-moss-800">+{r.xp} XP</span></div>)}</div> : <p className="mt-4 text-sm text-ink-soft">Riwayat permainanmu akan muncul di sini.</p>}</div></section>
  </div>;
}
