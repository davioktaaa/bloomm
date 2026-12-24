"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button, ButtonLink, Chip, ChipGroup } from "../ui";
import { useBloom } from "@/lib/store";
import { LESSONS } from "@/lib/lessons";
import { SOUND_KEY, burstAt, buzz, chime, fanfare, motionOk, soundOn, tone } from "@/lib/fx";
import type { ToolSlug } from "@/lib/schema";
import { defineTool, toggle } from "./helpers";

function shuffle<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

/** Skor terbaik dari catatan sebelumnya, untuk ditampilkan di layar awal. */
function useBest(slug: ToolSlug, key = "score"): number | null {
  const { state } = useBloom();
  let best: number | null = null;
  for (const e of state.entries) {
    const v = e.data[key];
    if (e.type === slug && typeof v === "number" && (best === null || v > best)) best = v;
  }
  return best;
}

function Intro({ text, best, label = "skor terbaikmu", onStart, children }: { text: string; best: number | null; label?: string; onStart: () => void; children?: ReactNode }) {
  return (
    <div className="space-y-5">
      <p className="text-lg">{text}</p>
      {best !== null && <p className="font-bold">Rekor pribadi: {best} ({label}). Bandingkan hanya dengan dirimu sendiri.</p>}
      {children}
      <div className="flex flex-wrap items-center gap-3">
        <Button icon="play" onClick={onStart}>
          Main
        </Button>
        <SoundToggle />
      </div>
    </div>
  );
}

function SoundToggle() {
  const [on, setOn] = useState(soundOn);
  return (
    <button
      type="button"
      aria-pressed={on}
      className="min-h-11 rounded-full border-2 border-line bg-paper px-4 font-bold"
      onClick={() => {
        try { localStorage.setItem(SOUND_KEY, on ? "off" : "on"); } catch { /* diblokir */ }
        setOn(!on);
        if (!on) chime(3);
      }}
    >
      <span aria-hidden="true">{on ? "🔊" : "🔇"}</span> Suara
    </button>
  );
}

const Stat = ({ k, v }: { k: string; v: string | number }) => (
  <div className="rounded-2xl border-2 border-line bg-paper px-4 py-3 text-center">
    <p className="font-display text-3xl font-bold">{v}</p>
    <p className="text-sm text-ink-soft">{k}</p>
  </div>
);

// ---------- Brain Forest: Tukar Cepat ----------
interface Cue {
  cue: string;
  options: { t: string; good: boolean }[];
  why: string;
}
const CUES: Cue[] = [
  { cue: "Bosan menunggu antrean", options: [{ t: "Lihat sekitar, tarik napas pelan", good: true }, { t: "Buka feed “sebentar saja”", good: false }, { t: "Cek semua notifikasi", good: false }], why: "Jeda kecil memberi otak istirahat tanpa layar." },
  { cue: "Tugas terasa berat, mau kabur", options: [{ t: "Kerjakan 2 menit saja", good: true }, { t: "Scroll dulu biar tenang", good: false }, { t: "Buka game dulu", good: false }] , why: "Mulai dari 2 menit menurunkan hambatan awal." },
  { cue: "Notifikasi masuk saat belajar", options: [{ t: "Biarkan, lanjut satu paragraf", good: true }, { t: "Balas sekarang juga", good: false }, { t: "Buka aplikasinya sekalian", good: false }], why: "Menunda notifikasi melatih jeda sebelum bereaksi." },
  { cue: "Sepi di kamar malam hari", options: [{ t: "Kirim pesan ke satu teman", good: true }, { t: "Scroll sampai larut", good: false }, { t: "Tonton video berantai", good: false }], why: "Kebersamaan nyata sering lebih menenangkan." },
  { cue: "Tangan refleks meraih ponsel", options: [{ t: "Tarik napas, tanya: mau apa?", good: true }, { t: "Buka aplikasi paling atas", good: false }, { t: "Cek jam lalu lanjut scroll", good: false }], why: "Menamai dorongan membuatnya lebih mudah dikendalikan." },
  { cue: "Stres setelah hari yang panjang", options: [{ t: "Jalan kaki 5 menit", good: true }, { t: "Maraton video pendek", good: false }, { t: "Scroll berita buruk", good: false }], why: "Gerak ringan membantu melepas ketegangan." },
  { cue: "Sudah lewat jam tidur", options: [{ t: "Taruh ponsel jauh dari kasur", good: true }, { t: "Satu video lagi", good: false }, { t: "Balas semua chat", good: false }], why: "Jarak fisik dari ponsel lebih ampuh daripada tekad." },
  { cue: "Makan sendirian", options: [{ t: "Makan tanpa layar, rasakan rasanya", good: true }, { t: "Makan sambil scroll", good: false }, { t: "Makan sambil cek notifikasi", good: false }], why: "Makan sadar membuat jeda dari layar terasa menyenangkan." },
  { cue: "Teman pamer liburan di story", options: [{ t: "Ucapkan selamat lalu tutup aplikasi", good: true }, { t: "Bandingkan dengan hidupmu seharian", good: false }, { t: "Scroll semua unggahannya", good: false }], why: "Berhenti sebelum membandingkan menjaga suasana hati." },
  { cue: "Baru bangun, mata masih berat", options: [{ t: "Buka tirai dan minum air", good: true }, { t: "Cek semua chat di kasur", good: false }, { t: "Tonton video dulu", good: false }], why: "Cahaya dan air membantu tubuh benar-benar bangun." },
  { cue: "Menunggu unduhan selesai", options: [{ t: "Regangkan bahu sebentar", good: true }, { t: "Buka aplikasi video pendek", good: false }, { t: "Cek notifikasi berulang", good: false }], why: "Jeda bergerak tidak menyeretmu lebih jauh." },
  { cue: "Canggung di tempat ramai", options: [{ t: "Perhatikan tiga benda di sekitar", good: true }, { t: "Pura-pura sibuk scroll", good: false }, { t: "Buka semua aplikasi", good: false }], why: "Mengamati sekitar menenangkan tanpa menghindar." },
  { cue: "Habis dikritik", options: [{ t: "Tulis satu hal yang bisa dipelajari", good: true }, { t: "Lampiaskan di komentar", good: false }, { t: "Scroll sampai lupa", good: false }], why: "Menulis memberi jarak dari emosi pertama." },
  { cue: "Ide bagus muncul saat belajar", options: [{ t: "Catat di kertas, lanjut", good: true }, { t: "Cari tahu sekarang juga", good: false }, { t: "Buka lima tab baru", good: false }], why: "Ide aman tercatat, fokus tetap utuh." },
  { cue: "Ponsel bergetar saat ngobrol", options: [{ t: "Biarkan sampai obrolan selesai", good: true }, { t: "Cek diam-diam", good: false }, { t: "Balas panjang dulu", good: false }], why: "Perhatian penuh terasa oleh lawan bicara." },
  { cue: "Akhir pekan terasa kosong", options: [{ t: "Ajak seseorang jalan atau mulai hobi", good: true }, { t: "Maraton feed seharian", good: false }, { t: "Rebahan sambil gulir", good: false }], why: "Rencana kecil mengisi waktu dengan hal yang berkesan." },
];
const ROUND_MS = 7000;
/** Tiap ronde sedikit lebih cepat. */
const roundMs = (round: number) => ROUND_MS - round * 350;

export const TukarCepat = defineTool(function TukarCepatForm({ api }) {
  const best = useBest("game-tukar-cepat");
  const [phase, setPhase] = useState<"intro" | "play" | "end">("intro");
  const [rounds, setRounds] = useState<Cue[]>([]);
  const [i, setI] = useState(0);
  const [deadline, setDeadline] = useState(0);
  const [now, setNow] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [streak, setStreak] = useState(0);
  const chooseRef = useRef<(n: number) => void>(() => {});

  const choose = (n: number) => {
    if (picked !== null) return;
    const good = n >= 0 && rounds[i].options[n].good;
    setPicked(n);
    if (good) {
      setScore((s) => s + 10 + Math.min(streak, 5) * 2 + Math.max(0, Math.round((deadline - Date.now()) / 1000)));
      setCorrect((c) => c + 1);
      setStreak(streak + 1);
      chime(streak);
    } else {
      setStreak(0);
      buzz();
    }
  };
  useEffect(() => {
    chooseRef.current = choose;
  });
  useEffect(() => {
    if (phase !== "play" || picked !== null) return;
    const id = setInterval(() => {
      const n = Date.now();
      setNow(n);
      if (n >= deadline) chooseRef.current(-1);
    }, 100);
    return () => clearInterval(id);
  }, [phase, picked, deadline]);

  if (phase === "intro") {
    return (
      <Intro
        text="Dorongan datang, kamu punya 7 detik untuk memilih respons yang menggantikan scroll. Delapan ronde, makin cepat makin banyak poin."
        best={best}
        onStart={() => {
          setRounds(shuffle(CUES).slice(0, 8).map((c) => ({ ...c, options: shuffle(c.options) })));
          setI(0);
          setScore(0);
          setCorrect(0);
          setStreak(0);
          setPicked(null);
          const n = Date.now();
          setNow(n);
          setDeadline(n + ROUND_MS);
          setPhase("play");
        }}
      />
    );
  }

  if (phase === "end") {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <Stat k="skor" v={score} />
          <Stat k="respons sehat" v={`${correct} / ${rounds.length}`} />
        </div>
        <p className="text-ink-soft">Di dunia nyata, memilih respons ini berulang-ulang yang membuat jalur barunya makin mudah.</p>
        <Button onClick={() => api.submit("game-tukar-cepat", { score, correct, rounds: rounds.length }, [])}>Simpan skor</Button>
      </div>
    );
  }

  const cur = rounds[i];
  const left = Math.max(0, deadline - now);
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between text-sm font-bold">
        <span>Ronde {i + 1} / {rounds.length}</span>
        <span key={score} className="pop">{streak > 1 ? `🔥 ${streak}x · ` : ""}Skor {score}</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-moss-100" role="progressbar" aria-label="Sisa waktu" aria-valuemin={0} aria-valuemax={roundMs(i)} aria-valuenow={picked === null ? left : 0}>
        <div className="h-full bg-moss-500 transition-[width] duration-100" style={{ width: `${picked === null ? (left / roundMs(i)) * 100 : 0}%` }} />
      </div>
      <div key={cur.cue} className="card-in rounded-3xl border-2 border-moss-300 bg-moss-50 px-6 py-6 text-center">
        <p className="text-sm font-bold uppercase tracking-wider text-moss-700">Dorongan muncul</p>
        <p className="mt-1 font-display text-2xl">{cur.cue}</p>
      </div>
      <div className="grid gap-3">
        {cur.options.map((o, n) => {
          const show = picked !== null;
          const cls = !show ? "border-line bg-paper hover:border-moss-500" : o.good ? "border-moss-700 bg-moss-100" : picked === n ? "border-blush-300 bg-blush-100" : "border-line bg-paper opacity-60";
          return (
            <button key={o.t} type="button" disabled={show} onClick={(e) => { if (o.good) burstAt(e.currentTarget, "#6fa37c"); choose(n); }} className={`rounded-2xl border-2 px-5 py-4 text-left text-lg font-semibold transition active:scale-[0.97] ${show && o.good ? "pop " : show && picked === n ? "shake " : ""}${cls}`}>
              {o.t}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <div className="space-y-3" aria-live="polite">
          <p className="text-ink-soft">{picked === -1 ? "Waktu habis, tidak apa-apa. " : ""}{cur.why}</p>
          <Button
            onClick={() => {
              if (i + 1 >= rounds.length) return setPhase("end");
              const n = Date.now();
              setI(i + 1);
              setPicked(null);
              setNow(n);
              setDeadline(n + roundMs(i + 1));
            }}
          >
            {i + 1 >= rounds.length ? "Lihat hasil" : "Ronde berikutnya"}
          </Button>
        </div>
      )}
    </div>
  );
});

// ---------- Focus Kingdom: Bintang Jatuh (go / no-go) ----------
type Kind = "star" | "comet" | "bell";
interface Falling {
  id: number;
  kind: Kind;
  /** Posisi: x dalam persen lebar, y dalam piksel. */
  x: number;
  y: number;
  vy: number;
  phase: number;
  age: number;
}
const GAME_MS = 30_000;
const FIELD = 420;

export const BintangJatuh = defineTool(function BintangJatuhForm({ api }) {
  const best = useBest("game-bintang-jatuh");
  const [phase, setPhase] = useState<"intro" | "play" | "end">("intro");
  const [items, setItems] = useState<Falling[]>([]);
  const [caught, setCaught] = useState(0);
  const [tempted, setTempted] = useState(0);
  const [combo, setCombo] = useState(0);
  const [left, setLeft] = useState(GAME_MS / 1000);
  const [shaking, setShaking] = useState(0);
  const counter = useRef(0);

  useEffect(() => {
    if (phase !== "play") return;
    const calm = motionOk() ? 1 : 0.55;
    let frame = 0;
    let prev = performance.now();
    let elapsed = 0;
    let spawnIn = 0;
    const loop = (t: number) => {
      // dt dibatasi agar tab yang baru aktif lagi tidak melompat.
      const dt = Math.min(0.05, (t - prev) / 1000);
      prev = t;
      elapsed += dt;
      spawnIn -= dt;
      const progress = elapsed / (GAME_MS / 1000);
      if (progress >= 1) {
        fanfare();
        setPhase("end");
        return;
      }
      setLeft(Math.ceil(GAME_MS / 1000 - elapsed));
      const spawn: Falling[] = [];
      if (spawnIn <= 0) {
        spawnIn = 0.75 - progress * 0.35 + Math.random() * 0.25;
        const r = Math.random();
        const kind: Kind = r < 0.08 ? "comet" : r < 0.7 ? "star" : "bell";
        spawn.push({ id: counter.current++, kind, x: 8 + Math.random() * 84, y: -30, vy: (kind === "comet" ? 150 : 60 + progress * 60) * calm, phase: Math.random() * 6, age: 0 });
      }
      setItems((cur) => [
        ...cur.map((it) => ({ ...it, age: it.age + dt, vy: it.vy + 55 * calm * dt, y: it.y + it.vy * dt })).filter((it) => it.y < FIELD + 30),
        ...spawn,
      ]);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [phase]);

  const hit = (it: Falling, el: Element) => {
    setItems((cur) => cur.filter((x) => x.id !== it.id));
    if (it.kind === "bell") {
      setTempted((t) => t + 1);
      setCombo(0);
      setShaking((n) => n + 1);
      burstAt(el, "#6fa8d6", 8);
      buzz();
    } else {
      setCaught((c) => c + (it.kind === "comet" ? 3 : 1) + (combo >= 5 ? 1 : 0));
      setCombo((c) => c + 1);
      burstAt(el, it.kind === "comet" ? "#e88a82" : "#e4a64b", it.kind === "comet" ? 24 : 12);
      chime(combo);
    }
  };

  if (phase === "intro") {
    return (
      <Intro
        text="Bintang berjatuhan makin cepat. Ketuk bintang emas, biarkan lonceng notifikasi lewat. Komet bernilai tiga, dan 5 tangkapan beruntun memberi bonus. 30 detik."
        best={best}
        label="bintang"
        onStart={() => {
          setItems([]);
          setCaught(0);
          setTempted(0);
          setCombo(0);
          setShaking(0);
          setLeft(GAME_MS / 1000);
          setPhase("play");
        }}
      >
        <button
          type="button"
          className="text-sm underline underline-offset-4"
          onClick={() => api.submit("game-bintang-jatuh", { score: 0, tempted: 0, skipped: true }, [])}
        >
          Gerakannya terlalu cepat untukku, lewati gamenya
        </button>
      </Intro>
    );
  }

  if (phase === "end") {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <Stat k="bintang tertangkap" v={caught} />
          <Stat k="tergoda lonceng" v={tempted} />
        </div>
        <p className="text-ink-soft">Tergoda itu wajar, itulah yang dilatih. Yang penting kamu makin sering sadar sebelum mengetuk.</p>
        <Button onClick={() => api.submit("game-bintang-jatuh", { score: caught, tempted }, [])}>Simpan skor</Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between font-bold">
        <span key={caught} className="pop">⭐ {caught}</span>
        <span>{combo > 1 ? `🔥 ${combo}x` : ""}</span>
        <span>{left} dtk</span>
      </div>
      <div key={shaking} className={`night relative touch-none select-none overflow-hidden rounded-3xl border-2 border-dusk-300 ${shaking ? "shake" : ""}`} style={{ height: FIELD }}>
        {items.map((it) => (
          <button
            key={it.id}
            type="button"
            aria-label={it.kind === "bell" ? "Lonceng notifikasi" : it.kind === "comet" ? "Komet" : "Bintang emas"}
            onPointerDown={(e) => hit(it, e.currentTarget)}
            onClick={(e) => { if (e.detail === 0) hit(it, e.currentTarget); }}
            className="absolute left-0 top-0 grid size-14 place-items-center text-3xl"
            style={{ left: `calc(${it.x}% - 1.75rem)`, transform: `translate(${Math.sin(it.phase + it.age * 2) * 14}px, ${it.y - 28}px) rotate(${Math.sin(it.phase + it.age * 3) * 18}deg)` }}
          >
            <span className={it.kind === "bell" ? "rounded-full bg-sky-100 px-2 py-1 text-2xl ring-2 ring-sky-300" : it.kind === "comet" ? "text-4xl drop-shadow-[0_0_10px_#fff]" : "drop-shadow-[0_0_8px_#f0c987]"}>
              {it.kind === "bell" ? "🔔" : it.kind === "comet" ? "☄️" : "⭐"}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
});

// ---------- Dreamland: Napas Bintang ----------
const CYCLES = 5;
const EXHALE_MS = 6000;
const MIN_SCALE = 0.55;

export const NapasBintang = defineTool(function NapasBintangForm({ api }) {
  const best = useBest("game-napas-bintang", "stars");
  const [phase, setPhase] = useState<"intro" | "idle" | "inhale" | "exhale" | "end">("intro");
  const [cycle, setCycle] = useState(0);
  const [stars, setStars] = useState(0);
  const [now, setNow] = useState(0);
  const [mark, setMark] = useState(0);
  const [peak, setPeak] = useState(MIN_SCALE);
  const [last, setLast] = useState<"" | "good" | "short" | "long">("");

  useEffect(() => {
    if (phase !== "inhale" && phase !== "exhale") return;
    const id = setInterval(() => {
      const n = Date.now();
      setNow(n);
      if (phase === "exhale" && n - mark >= EXHALE_MS) {
        if (cycle + 1 >= CYCLES) setPhase("end");
        else {
          setCycle(cycle + 1);
          setPhase("idle");
        }
      }
    }, 50);
    return () => clearInterval(id);
  }, [phase, mark, cycle]);

  const press = () => {
    if (phase !== "idle") return;
    const n = Date.now();
    setMark(n);
    setNow(n);
    setLast("");
    tone(196, 1.2);
    setPhase("inhale");
  };
  const release = () => {
    if (phase !== "inhale") return;
    const n = Date.now();
    const held = n - mark;
    setPeak(MIN_SCALE + (1 - MIN_SCALE) * Math.min(1, held / 4000));
    if (held >= 3000 && held <= 5500) {
      setStars((s) => s + 1);
      chime(stars + 2);
      setLast("good");
    } else setLast(held < 3000 ? "short" : "long");
    setMark(n);
    setNow(n);
    setPhase("exhale");
  };

  if (phase === "intro") {
    return (
      <Intro
        text="Tahan tombol untuk menarik napas (sekitar 4 detik), lepas lalu hembuskan pelan selama 6 detik. Tangkap bintang di tiap napas yang pas. Lima napas, sekitar satu menit."
        best={best}
        label="bintang"
        onStart={() => {
          setCycle(0);
          setStars(0);
          setLast("");
          setPhase("idle");
        }}
      >
        <p className="text-sm text-ink-soft">Kalau terasa pusing atau tidak nyaman, berhenti dan bernapaslah seperti biasa.</p>
      </Intro>
    );
  }

  if (phase === "end") {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <Stat k="bintang" v={`${stars} / ${CYCLES}`} />
          <Stat k="napas" v={CYCLES} />
        </div>
        <p className="text-ink-soft">Napas yang lebih panjang saat menghembuskan membantu tubuh beralih ke mode istirahat.</p>
        <Button onClick={() => api.submit("game-napas-bintang", { stars, cycles: CYCLES }, [])}>Simpan hasil</Button>
      </div>
    );
  }

  const scale =
    phase === "inhale"
      ? MIN_SCALE + (1 - MIN_SCALE) * Math.min(1, (now - mark) / 4000)
      : phase === "exhale"
        ? MIN_SCALE + (peak - MIN_SCALE) * Math.max(0, 1 - (now - mark) / EXHALE_MS)
        : MIN_SCALE;
  const cue =
    phase === "idle"
      ? "Tahan tombol untuk menarik napas"
      : phase === "inhale"
        ? "Tarik napas… lepas kalau sudah penuh"
        : last === "good"
          ? "Bagus! Hembuskan perlahan…"
          : last === "short"
            ? "Agak singkat. Hembuskan perlahan…"
            : "Cukup panjang. Hembuskan perlahan…";
  return (
    <div className="space-y-6 text-center">
      <p className="font-bold">Napas {cycle + 1} / {CYCLES} · ⭐ {stars}</p>
      <div className="night relative mx-auto grid h-80 w-full max-w-sm place-items-center overflow-hidden rounded-[2rem]">
        {Array.from({ length: stars }, (_, n) => (
          <span key={n} aria-hidden="true" className="pop absolute text-2xl" style={{ left: `${10 + n * 19}%`, top: `${8 + (n % 2) * 8}%` }}>⭐</span>
        ))}
        {phase === "exhale" && <span key={cycle} aria-hidden="true" className="ripple absolute size-48 rounded-full border-2 border-dusk-300" />}
        <div
          className="orb relative grid size-56 place-items-center rounded-full border-2 border-dusk-300 bg-dusk-100"
          style={{ transform: `scale(${scale})` }}
        >
          <span className="text-5xl">{last === "good" && phase === "exhale" ? "⭐" : "🌙"}</span>
        </div>
      </div>
      <p className="text-lg" aria-live="polite">{cue}</p>
      <button
        type="button"
        disabled={phase === "exhale"}
        onPointerDown={press}
        onPointerUp={release}
        onPointerCancel={release}
        onPointerLeave={release}
        onKeyDown={(e) => {
          if ((e.key === " " || e.key === "Enter") && !e.repeat) {
            e.preventDefault();
            press();
          }
        }}
        onKeyUp={(e) => {
          if (e.key === " " || e.key === "Enter") release();
        }}
        className="mx-auto block min-h-14 w-full max-w-xs touch-none select-none rounded-full bg-dusk-700 px-8 py-4 text-lg font-bold text-white shadow-soft disabled:opacity-50"
      >
        {phase === "inhale" ? "Lepas" : "Tahan untuk tarik napas"}
      </button>
    </div>
  );
});

// ---------- Knowledge Academy: Pasangan Kartu ----------
interface Tile {
  key: string;
  card: string;
  text: string;
  side: "front" | "back";
}
const clip = (t: string) => (t.length > 70 ? `${t.slice(0, 70)}…` : t);

export const PasanganKartu = defineTool(function PasanganKartuForm({ api }) {
  const { state } = useBloom();
  const best = useBest("game-pasangan-kartu", "pairs");
  const [tiles, setTiles] = useState<Tile[] | null>(null);
  const [open, setOpen] = useState<string[]>([]);
  const [done, setDone] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);

  const own = state.cards.length >= 3;

  if (tiles === null) {
    return (
      <Intro
        text={`Cocokkan setiap pertanyaan dengan jawabannya. ${own ? "Memakai kartumu sendiri." : "Kartumu belum cukup, jadi memakai soal dari Pelajaran. Kartunya berbeda tiap main."}`}
        best={best}
        label="pasangan"
        onStart={() => {
          const deck = own ? state.cards : LESSONS.flatMap((l) => l.quiz.map((q, n) => ({ id: `${l.id}-${n}`, front: q.q, back: q.options[0] })));
          // Jawaban kembar membuat pasangan ambigu, jadi disaring.
          const picked = [...new Map(shuffle(deck).map((c) => [c.back, c])).values()].slice(0, 6);
          setTiles(
            shuffle(
              picked.flatMap((c) => [
                { key: `${c.id}-f`, card: c.id, text: clip(c.front), side: "front" as const },
                { key: `${c.id}-b`, card: c.id, text: clip(c.back), side: "back" as const },
              ]),
            ),
          );
          setOpen([]);
          setDone([]);
          setMoves(0);
        }}
      />
    );
  }

  const pairs = tiles.length / 2;
  if (done.length === tiles.length) {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <Stat k="pasangan" v={pairs} />
          <Stat k="langkah" v={moves} />
        </div>
        {!own && <ButtonLink href="/tools/flashcard-create" variant="secondary">Buat kartuku sendiri</ButtonLink>}
        <p className="text-ink-soft">Semakin sedikit langkah, semakin kuat ingatanmu. Kartu yang terasa susah bisa diulang di alat Ulang kartu.</p>
        <Button onClick={() => api.submit("game-pasangan-kartu", { pairs, moves }, [])}>Simpan hasil</Button>
      </div>
    );
  }

  const tap = (t: Tile, el: Element) => {
    if (open.length === 2 || open.includes(t.key) || done.includes(t.key)) return;
    const next = [...open, t.key];
    setOpen(next);
    tone(440, 0.08);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = next.map((k) => tiles.find((x) => x.key === k)!);
      if (a.card === b.card && a.side !== b.side) {
        setTimeout(() => {
          burstAt(el, "#6fa37c", 16);
          if (done.length + 2 === tiles.length) fanfare();
          else chime(done.length / 2);
          setDone((d) => [...d, a.key, b.key]);
          setOpen([]);
        }, 400);
      } else setTimeout(() => { buzz(); setOpen([]); }, 1000);
    }
  };

  return (
    <div className="space-y-4">
      <p className="font-bold">Langkah {moves} · Cocok {done.length / 2} / {pairs}</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {tiles.map((t) => {
          const shown = open.includes(t.key) || done.includes(t.key);
          return (
            <button
              key={t.key}
              type="button"
              onClick={(e) => tap(t, e.currentTarget)}
              aria-label={shown ? t.text : "Kartu tertutup"}
              className={`flip min-h-28 text-sm font-semibold ${shown ? "is-open" : ""} ${done.includes(t.key) ? "pop" : ""}`}
            >
              <span aria-hidden="true" className="flip-inner">
                <span className="flip-face flip-back">✿</span>
                <span className={`flip-face flip-front ${done.includes(t.key) ? "!border-moss-700 !bg-moss-100" : ""}`}>{shown ? t.text : ""}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
});

// ---------- Life Compass: Sortir Nilai ----------
const VALUES = ["Kejujuran", "Keluarga", "Belajar", "Kebebasan", "Kreativitas", "Kebaikan", "Ketenangan", "Prestasi", "Petualangan", "Kebersamaan", "Tanggung jawab", "Kesehatan", "Keadilan", "Humor"];

export const SortirNilai = defineTool(function SortirNilaiForm({ api }) {
  const [deck, setDeck] = useState<string[] | null>(null);
  const [i, setI] = useState(0);
  const [kept, setKept] = useState<string[]>([]);
  const [top, setTop] = useState<string[]>([]);
  const [drag, setDrag] = useState(0);
  const from = useRef<number | null>(null);

  if (deck === null) {
    return (
      <Intro
        text="Kartu nilai muncul satu per satu. Geser ke kanan untuk menyimpan, ke kiri untuk melewati (atau pakai tombol). Cepat saja, jangan terlalu dipikirkan. Lalu pilih tiga yang paling kamu rasa milikmu."
        best={null}
        onStart={() => {
          setDeck(shuffle(VALUES));
          setI(0);
          setKept([]);
          setTop([]);
        }}
      />
    );
  }

  if (i < deck.length) {
    const sort = (keep: boolean) => {
      if (keep) setKept([...kept, deck[i]]);
      tone(keep ? 660 : 330, 0.1);
      setDrag(0);
      setI(i + 1);
    };
    return (
      <div className="space-y-5">
        <p className="text-sm font-bold">Kartu {i + 1} / {deck.length}</p>
        <div className="relative">
          <div aria-hidden="true" className="absolute inset-x-4 -bottom-2 top-4 rounded-3xl border-2 border-blush-200 bg-blush-50" />
          <div
            key={deck[i]}
            className="card-in relative grid min-h-52 cursor-grab touch-pan-y select-none place-items-center rounded-3xl border-2 border-blush-300 bg-blush-100 px-6 py-10 text-center shadow-lift"
            style={{ transform: `translateX(${drag}px) rotate(${drag / 18}deg)`, transition: from.current === null ? "transform .35s cubic-bezier(.2,1.4,.4,1)" : "none" }}
            onPointerDown={(e) => { from.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); }}
            onPointerMove={(e) => { if (from.current !== null) setDrag(e.clientX - from.current); }}
            onPointerUp={() => {
              from.current = null;
              if (Math.abs(drag) > 90) sort(drag > 0);
              else setDrag(0);
            }}
            onPointerCancel={() => { from.current = null; setDrag(0); }}
          >
            {Math.abs(drag) > 30 && <span className="absolute top-3 text-lg font-extrabold text-blush-700">{drag > 0 ? "♥ Simpan" : "Lewati"}</span>}
            <p className="font-display text-4xl">{deck[i]}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button onClick={(e) => { burstAt(e.currentTarget, "#e88a82", 8); sort(true); }}>Penting buatku</Button>
          <Button variant="secondary" onClick={() => sort(false)}>Lewati</Button>
        </div>
      </div>
    );
  }

  const pool = kept.length === 0 ? deck : kept;
  const finalPick = pool.length <= 3 ? pool : top;
  return (
    <div className="space-y-5">
      <ChipGroup label="Dari yang kamu simpan, pilih tiga yang paling kuat" hint={pool.length <= 3 ? "Semuanya sudah terpilih." : "Pilih maksimal tiga."}>
        {pool.map((v) => (
          <Chip key={v} selected={finalPick.includes(v)} disabled={pool.length <= 3 || (!top.includes(v) && top.length >= 3)} onClick={() => setTop(toggle(top, v))}>
            {v}
          </Chip>
        ))}
      </ChipGroup>
      <Button disabled={finalPick.length === 0} onClick={() => api.submit("game-sortir-nilai", { values: finalPick, kept: kept.length }, [])}>
        Simpan nilai-nilaiku
      </Button>
    </div>
  );
});
