"use client";

import Link from "next/link";
import { useBloom } from "@/lib/store";
import { growthOf, questsOfWorld, worldById, type WorldId } from "@/lib/quests";
import { TOOLS } from "./tools/registry";
import { WorldScene } from "./WorldArt";
import { QuestRow } from "./QuestRow";
import { Icon } from "./Icon";
import { Callout } from "./ui";
import { WorldLessons } from "./LessonList";

export function WorldView({ world }: { world: WorldId }) {
  const { state } = useBloom();
  const w = worldById(world);
  const quests = questsOfWorld(world);
  const growth = growthOf(state, world);
  const tools = Object.entries(TOOLS).filter(([, t]) => t.world === world);
  const count = (id: string) => state.completions.filter((c) => c.id === id).length;

  return (
    <div>
      <nav aria-label="Jejak halaman" className="mb-4">
        <Link href="/worlds" className="inline-flex items-center gap-1.5 font-bold text-moss-800 hover:underline">
          <Icon name="back" size={18} /> Peta dunia
        </Link>
      </nav>

      {state.settings.gamification && (
        <WorldScene world={world} growth={growth} className={`aspect-[5/2] rounded-[2rem] border-2 ${w.ui.border} shadow-soft`} />
      )}

      <header className="mt-6">
        <p className={`text-sm font-bold uppercase tracking-wider ${w.ui.text}`}>{w.module}</p>
        <h1 className="text-3xl sm:text-4xl">{w.name}</h1>
        <p className="mt-2 max-w-2xl text-lg text-ink-soft">
          {w.tagline} {growth > 0 ? `Kamu sudah menyelesaikan ${growth} misi di sini.` : "Belum ada misi yang selesai, dan tidak ada yang mengejarmu."}
        </p>
      </header>

      {world === "dream" && (
        <div className="mt-6 max-w-2xl">
          <Callout tone="care" title={new Date().getHours() < 6 ? "Sudah larut" : "Soal tidur"}>
            {new Date().getHours() < 6
              ? "Kalau kamu masih terjaga, tidak apa-apa. Pilih satu misi tenang, lalu istirahatkan layar. "
              : ""}
            Modul ini berisi kebiasaan tidur umum, bukan pengobatan. Kalau sulit tidur berlangsung lama atau sangat mengganggu
            siangmu, bicarakan dengan tenaga kesehatan.
          </Callout>
        </div>
      )}

      <section className="mt-10" aria-labelledby="pelajaran">
        <h2 id="pelajaran" className="text-2xl">
          Pelajaran
        </h2>
        <p className="mb-4 mt-1 text-ink-soft">Kartu singkat dan kuis, sekitar 3 menit.</p>
        <WorldLessons world={world} />
        {world === "academy" && (
          <Link href="/belajar" className="mt-4 inline-flex min-h-12 items-center rounded-full bg-sky-700 px-6 font-bold text-white">
            Pilih topik sendiri, AI yang buat materinya
          </Link>
        )}
      </section>

      <section className="mt-10" aria-labelledby="misi">
        <h2 id="misi" className="text-2xl">
          Misi
        </h2>
        <p className="mb-2 mt-1 text-ink-soft">Urutannya bebas. Pilih yang terasa paling mungkin hari ini.</p>
        <ul className="divide-y divide-line">
          {quests.map((q) => (
            <QuestRow key={q.id} quest={q} doneCount={count(q.id)} />
          ))}
        </ul>
      </section>

      <section className="mt-10" aria-labelledby="alat">
        <h2 id="alat" className="text-2xl">
          Alat bebas
        </h2>
        <p className="mb-4 mt-1 text-ink-soft">Bisa dipakai kapan saja tanpa perlu memulai misi.</p>
        <ul className="flex flex-wrap gap-3">
          {tools.map(([slug, t]) => (
            <li key={slug}>
              <Link
                href={`/tools/${slug}`}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full border-2 ${w.ui.border} ${w.ui.soft} px-4 py-2 font-bold ${w.ui.text} hover:brightness-95`}
              >
                {t.title}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
