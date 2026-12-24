"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LESSONS, LESSON_KEY, optionOrder, parseProgress, type Lesson } from "@/lib/lessons";
import { worldById } from "@/lib/quests";
import { useStored } from "@/lib/useStored";
import { Mascot } from "./Mascot";
import { Button, ButtonLink } from "./ui";

export function LessonPlayer({ lesson }: { lesson: Lesson }) {
  const ai = lesson.id.startsWith("ai-");
  const world = worldById(lesson.world);
  const [, setProgress] = useStored(LESSON_KEY, parseProgress);
  const [card, setCard] = useState(0);
  /** Antrean soal; jawaban salah kembali ke belakang antrean sampai benar. */
  const [queue, setQueue] = useState<number[]>(() => lesson.quiz.map((_, i) => i));
  const [missed, setMissed] = useState<number[]>([]);
  const [choice, setChoice] = useState<number | null>(null);
  const [turn, setTurn] = useState(0);
  const dragX = useRef<number | null>(null);
  const stage = useRef<HTMLDivElement>(null);

  const reading = card < lesson.cards.length;
  const done = !reading && queue.length === 0;
  const score = lesson.quiz.length - missed.length;
  const question = reading || done ? null : lesson.quiz[queue[0]];
  const total = lesson.cards.length + lesson.quiz.length;
  const position = reading ? card : total - queue.length;

  // Pindahkan fokus ke layar baru supaya pembaca layar dan keyboard ikut.
  const started = useRef(false);
  useEffect(() => {
    if (started.current) stage.current?.focus({ preventScroll: true });
    started.current = true;
  }, [card, turn, done]);

  const go = (delta: number) => setCard((c) => Math.max(0, Math.min(lesson.cards.length, c + delta)));

  const answer = (option: number) => {
    if (choice !== null) return;
    setChoice(option);
    if (option !== 0 && !missed.includes(queue[0])) setMissed((m) => [...m, queue[0]]);
  };

  const advance = () => {
    const [head, ...rest] = queue;
    const next = choice === 0 ? rest : [...rest, head];
    setQueue(next);
    setChoice(null);
    setTurn((t) => t + 1);
    if (next.length === 0) setProgress((p) => ({ ...p, [lesson.id]: { at: new Date().toISOString(), score } }));
  };

  const restart = () => {
    setCard(0);
    setQueue(lesson.quiz.map((_, i) => i));
    setMissed([]);
    setChoice(null);
    setTurn((t) => t + 1);
  };

  const following = LESSONS[(LESSONS.indexOf(lesson) + 1) % LESSONS.length];

  return (
    <div className="mx-auto max-w-xl">
      <Link href="/belajar" className="font-bold text-moss-800 underline underline-offset-4">
        Semua pelajaran
      </Link>
      <h1 className="mt-4 text-3xl">
        <span aria-hidden="true">{lesson.emoji} </span>
        {lesson.title}
      </h1>
      <p className="mt-1 text-ink-soft">{lesson.hook}</p>
      {ai && <p className="mt-2 inline-block rounded-full bg-sky-100 px-3 py-1 text-sm font-bold text-sky-700">Dibuat AI, bisa salah</p>}

      <div role="progressbar" aria-label="Kemajuan pelajaran" aria-valuemin={0} aria-valuemax={total} aria-valuenow={position} className="mt-5 flex gap-1.5">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={`h-2.5 flex-1 rounded-full transition-colors duration-500 ${i < position ? world.ui.solid : "bg-line"}`} />
        ))}
      </div>

      <div ref={stage} tabIndex={-1} className="mt-6 outline-none">
        {reading && (
          <>
            <div
              key={card}
              className={`card-in grid min-h-64 touch-pan-y select-none content-center rounded-[2rem] border-2 p-7 shadow-lift sm:p-9 ${world.ui.border} ${world.ui.soft}`}
              onPointerDown={(e) => { dragX.current = e.clientX; }}
              onPointerUp={(e) => {
                if (dragX.current === null) return;
                const dx = e.clientX - dragX.current;
                dragX.current = null;
                if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
              }}
              onPointerCancel={() => { dragX.current = null; }}
            >
              <h2 className="text-2xl sm:text-3xl">{lesson.cards[card][0]}</h2>
              <p className="mt-3 text-lg leading-relaxed">{lesson.cards[card][1]}</p>
            </div>
            <div className="mt-5 flex justify-between gap-3">
              <Button variant="secondary" onClick={() => go(-1)} disabled={card === 0}>Kembali</Button>
              <Button onClick={() => go(1)}>{card === lesson.cards.length - 1 ? "Mulai kuis" : "Lanjut"}</Button>
            </div>
          </>
        )}

        {question && (
          <div key={turn} className="card-in">
            <h2 className="text-2xl">{question.q}</h2>
            <ul className="mt-4 space-y-3">
              {optionOrder(question.q).map((option) => {
                const picked = choice === option;
                const correct = choice !== null && option === 0;
                return (
                  <li key={option}>
                    <button
                      type="button"
                      onClick={() => answer(option)}
                      aria-disabled={choice !== null}
                      className={`min-h-14 w-full rounded-2xl border-2 px-5 py-3 text-left font-bold transition active:scale-[0.98] ${
                        correct ? "pop border-moss-700 bg-moss-100" : picked ? "shake border-blush-700 bg-blush-100" : "border-line bg-paper hover:border-moss-500"
                      }`}
                    >
                      {question.options[option]}
                      {correct && <span className="float-right">✓ Benar</span>}
                      {picked && !correct && <span className="float-right">✗ Belum</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
            <div aria-live="polite">
              {choice !== null && (
                <div className="rise mt-4 rounded-2xl bg-paper p-4">
                  <p>{choice === 0 ? "Tepat. " : "Hampir. Soal ini akan muncul lagi. "}{question.why}</p>
                  <Button className="mt-3" onClick={advance}>Lanjut</Button>
                </div>
              )}
            </div>
          </div>
        )}

        {done && (
          <div className="card-in relative overflow-hidden rounded-[2rem] border-2 border-moss-300 bg-paper p-7 text-center shadow-lift">
            <div aria-hidden="true" className="confetti">
              {Array.from({ length: 24 }, (_, i) => (
                <i key={i} style={{ left: `${(i * 41) % 100}%`, animationDelay: `${(i % 8) * 90}ms`, background: ["#6fa37c", "#e4a64b", "#8c86d6", "#6fa8d6", "#e88a82"][i % 5] }} />
              ))}
            </div>
            <div className="flex justify-center"><Mascot mood="cheer" size={130} /></div>
            <h2 className="mt-2 text-3xl">Pelajaran selesai!</h2>
            <p className="mt-2 text-ink-soft">
              {score} dari {lesson.quiz.length} benar pada percobaan pertama. Ulangi beberapa hari lagi supaya lebih nempel.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <ButtonLink href={`/tools/${lesson.tool}`}>Praktikkan sekarang</ButtonLink>
              <ButtonLink href={ai ? "/belajar" : `/belajar/${following.id}`} variant="secondary">{ai ? "Buat materi lain" : "Pelajaran berikutnya"}</ButtonLink>
              <Button variant="quiet" onClick={restart}>Ulangi</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
