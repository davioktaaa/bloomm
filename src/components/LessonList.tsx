"use client";

import Link from "next/link";
import { useState } from "react";
import { LESSON_KEY, isDue, lessonsOfWorld, nextLesson, parseProgress, type Lesson, type LessonProgress } from "@/lib/lessons";
import { WORLDS, worldById, type WorldId } from "@/lib/quests";
import { useStored } from "@/lib/useStored";

function Cards({ lessons, progress, now }: { lessons: Lesson[]; progress: LessonProgress; now: Date }) {
  return (
    <ul className="stagger grid gap-3 sm:grid-cols-2">
      {lessons.map((l) => {
        const w = worldById(l.world);
        const p = progress[l.id];
        const status = !p ? "Baru" : isDue(p.at, now) ? "Waktunya diulang" : `Selesai, skor ${p.score}/3`;
        return (
          <li key={l.id}>
            <Link href={`/belajar/${l.id}`} className={`lift group flex h-full items-start gap-4 rounded-3xl border-2 bg-paper p-4 ${w.ui.border}`}>
              <span aria-hidden="true" className={`grid size-14 shrink-0 place-items-center rounded-2xl text-3xl transition-transform group-hover:rotate-12 group-hover:scale-110 ${w.ui.soft}`}>{l.emoji}</span>
              <span className="min-w-0">
                <span className="block font-extrabold leading-snug">{l.title}</span>
                <span className="mt-1 block text-sm text-ink-soft">{l.hook}</span>
                <span className={`mt-2 block text-sm font-bold ${w.ui.text}`}>{status}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function WorldLessons({ world }: { world: WorldId }) {
  const [progress] = useStored(LESSON_KEY, parseProgress);
  const [now] = useState(() => new Date());
  return <Cards lessons={lessonsOfWorld(world)} progress={progress} now={now} />;
}

export function LessonLibrary() {
  const [progress] = useStored(LESSON_KEY, parseProgress);
  const [now] = useState(() => new Date());
  return (
    <div className="space-y-10">
      {WORLDS.map((w) => (
        <section key={w.id} aria-labelledby={`belajar-${w.id}`}>
          <h2 id={`belajar-${w.id}`} className="mb-3 text-2xl">{w.name}</h2>
          <Cards lessons={lessonsOfWorld(w.id)} progress={progress} now={now} />
        </section>
      ))}
    </div>
  );
}

/** Ajakan di Beranda: satu pelajaran berikutnya. */
export function LessonSpotlight() {
  const [progress] = useStored(LESSON_KEY, parseProgress);
  const [now] = useState(() => new Date());
  const lesson = nextLesson(progress, now);
  const done = Object.keys(progress).length;
  const total = WORLDS.reduce((n, w) => n + lessonsOfWorld(w.id).length, 0);
  return (
    <section aria-labelledby="pelajaran-hari-ini" className="flex flex-col items-start gap-5 rounded-[2rem] border-2 border-dusk-300 bg-dusk-100 p-6 sm:flex-row sm:items-center sm:p-8">
      <span aria-hidden="true" className="bob text-7xl">{lesson?.emoji ?? "🎓"}</span>
      <div className="flex-1">
        <h2 id="pelajaran-hari-ini" className="text-2xl">{lesson ? lesson.title : "Semua pelajaran sudah dicoba"}</h2>
        <p className="mt-1 text-ink-soft">{lesson ? `${lesson.hook} Sekitar 3 menit.` : "Ulangi kapan saja."} {done} dari {total} selesai.</p>
      </div>
      <div className="flex flex-wrap gap-3">
        {lesson && <Link href={`/belajar/${lesson.id}`} className="lift inline-flex min-h-12 items-center rounded-full bg-dusk-700 px-6 font-bold text-white">{progress[lesson.id] ? "Ulang sekarang" : "Belajar sekarang"}</Link>}
        <Link href="/belajar" className="inline-flex min-h-12 items-center px-3 font-bold text-dusk-700 underline underline-offset-4">Semua pelajaran</Link>
      </div>
    </section>
  );
}
