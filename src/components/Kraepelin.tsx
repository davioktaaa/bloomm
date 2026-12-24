"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { KRAEPELIN, digits, seeded } from "@/lib/psikotes";
import { Button, Callout, ProgressBar } from "./ui";

const KEYS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
/** Cukup panjang agar tidak habis dalam 20 lajur. */
const LENGTH = 1000;

export function Kraepelin({ seed, onFinish, onExit, onRetry }: { seed: number; onFinish: (correct: number, total: number, seconds: number) => void; onExit: () => void; onRetry: () => void }) {
  const [nums] = useState(() => digits(seeded(seed), LENGTH));
  const [pos, setPos] = useState(0);
  const [round, setRound] = useState(0);
  const [perRound, setPerRound] = useState<number[]>(() => Array(KRAEPELIN.rounds).fill(0));
  const [correct, setCorrect] = useState(0);
  const done = round >= KRAEPELIN.rounds;
  const total = perRound.reduce((a, b) => a + b, 0);
  const saved = useRef(false);

  useEffect(() => {
    if (done) return;
    const start = Date.now();
    const id = setInterval(() => {
      const next = Math.min(KRAEPELIN.rounds, Math.floor((Date.now() - start) / (KRAEPELIN.secPerRound * 1000)));
      setRound(next);
    }, 250);
    return () => clearInterval(id);
  }, [done]);

  useEffect(() => {
    if (!done || saved.current || total === 0) return;
    saved.current = true;
    onFinish(correct, total, KRAEPELIN.rounds * KRAEPELIN.secPerRound);
  }, [done, total, correct, onFinish]);

  const answer = useCallback((n: number) => {
    if (done) return;
    if ((nums[pos % LENGTH] + nums[(pos + 1) % LENGTH]) % 10 === n) setCorrect((c) => c + 1);
    setPerRound((p) => p.map((v, i) => (i === round ? v + 1 : v)));
    setPos((p) => p + 1);
  }, [done, nums, pos, round]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (!e.repeat && /^[0-9]$/.test(e.key)) answer(Number(e.key)); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [answer]);

  if (done) {
    const peak = Math.max(1, ...perRound);
    const half = KRAEPELIN.rounds / 2;
    const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
    const change = sum(perRound.slice(half)) - sum(perRound.slice(0, half));
    return (
      <section className="mx-auto max-w-2xl space-y-5">
        <div className="card-in rounded-[2rem] border border-line bg-paper p-7 text-center shadow-lift">
          <p className="text-sm font-bold uppercase tracking-widest text-moss-700">Kraepelin selesai</p>
          <h1 className="mt-2 font-display text-7xl font-bold text-moss-700">{total ? Math.round((correct / total) * 100) : 0}%</h1>
          <p className="mt-2 text-ink-soft">{correct} benar dari {total} jawaban</p>
        </div>
        <div className="rounded-3xl border border-line bg-paper p-5">
          <h2 className="text-2xl">Kecepatan per lajur</h2>
          <div role="img" aria-label={`Jumlah jawaban per lajur: ${perRound.join(", ")}`} className="mt-4 flex h-32 items-end gap-1">
            {perRound.map((v, i) => <div key={i} className="min-w-0 flex-1 rounded-t bg-moss-500" style={{ height: `${(v / peak) * 100}%` }} />)}
          </div>
          <p className="mt-3 text-ink-soft">Rata-rata {(total / KRAEPELIN.rounds).toFixed(1)} per lajur. Paruh kedua {change >= 0 ? "naik" : "turun"} {Math.abs(change)} jawaban dibanding paruh pertama.</p>
        </div>
        <Callout title="Latihan saja">Hasil ini bukan penilaian psikolog.</Callout>
        <div className="flex flex-wrap justify-center gap-3">
          <Button onClick={onRetry}>Ulangi</Button>
          <Button variant="secondary" onClick={onExit}>Pilih tes lain</Button>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-sm text-center">
      <div className="mb-4 flex items-center justify-between">
        <Button variant="quiet" onClick={onExit}>Keluar</Button>
        <p className="font-bold" aria-live="polite">Lajur {round + 1} dari {KRAEPELIN.rounds}</p>
      </div>
      <ProgressBar value={round} max={KRAEPELIN.rounds} label="Lajur selesai" />
      <p className="mt-3 text-sm text-ink-soft">Jumlahkan dua angka, ketik digit terakhirnya. Contoh: 8 dan 7 = 15, ketik 5.</p>
      <div data-testid="pair" aria-live="polite" className="my-5 rounded-3xl bg-cream py-5 font-display text-6xl font-bold leading-tight">
        <p>{nums[pos % LENGTH]}</p>
        <p>{nums[(pos + 1) % LENGTH]}</p>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {KEYS.map((n) => (
          <button key={n} type="button" onClick={() => answer(n)} className={`min-h-14 rounded-2xl border-2 border-line bg-paper text-2xl font-bold transition active:scale-95 active:bg-moss-100 ${n === 0 ? "col-start-2" : ""}`}>
            {n}
          </button>
        ))}
      </div>
    </section>
  );
}
