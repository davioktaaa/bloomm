"use client";

import { LessonSpotlight } from "./LessonList";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useBloom } from "@/lib/store";
import {
  PLAYABLE_WORLDS,
  completedToday,
  growthOf,
  levelInfo,
  rankQuests,
  worldById,
  xpOf,
} from "@/lib/quests";
import { greeting } from "@/lib/util";
import { Mascot, type Mood } from "./Mascot";
import { WorldScene } from "./WorldArt";
import { Button, ButtonLink, ProgressBar } from "./ui";

export function HomeView() {
  const { state } = useBloom();
  const now = useMemo(() => new Date(), []);
  const [offset, setOffset] = useState(0);

  const ranked = rankQuests(state, now);
  const quest = ranked.length ? ranked[offset % ranked.length] : null;
  const todayCount = completedToday(state, now);
  const total = state.completions.length;
  const week = state.completions.filter((c) => now.getTime() - new Date(c.at).getTime() < 7 * 86_400_000).length;
  const game = state.settings.gamification;
  const xp = xpOf(state);
  const lvl = levelInfo(xp);

  const night = now.getHours() >= 22 || now.getHours() < 5;
  const mood: Mood = night ? "sleepy" : todayCount > 0 ? "cheer" : "happy";
  const line = night
    ? "Sudah larut. Misi hari ini bisa menunggu sampai besok, istirahat juga bagian dari perjalanan."
    : todayCount > 0
      ? "Hari ini sudah ada langkah. Itu cukup. Kalau masih ada energi, ada satu opsi di bawah."
      : total === 0
        ? "Kita mulai kecil saja ya. Satu misi, tanpa target apa pun."
        : "Hai lagi. Tidak ada yang tertinggal di sini, kita lanjut dari mana pun kamu berada.";

  const w = quest ? worldById(quest.world) : null;

  return (
    <div className="space-y-12">
      <section className="grid items-center gap-8 md:grid-cols-[1.5fr_1fr]">
        <div>
          <p className="mb-2 text-sm font-bold uppercase tracking-wider text-moss-700">{greeting(now)}</p>
          {quest && w ? (
            <div className={`rounded-[2rem] border-2 ${w.ui.border} ${w.ui.soft} p-6 sm:p-8`}>
              <p className={`text-sm font-bold uppercase tracking-wider ${w.ui.text}`}>
                {todayCount > 0 ? "Satu opsi lagi, kalau mau" : "Misi hari ini"} · {quest.minutes} menit · {w.name}
              </p>
              <h1 className="mt-3 text-3xl sm:text-4xl">{quest.title}</h1>
              <p className="mt-3 text-lg text-ink-soft">{quest.summary}</p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <ButtonLink href={`/quests/${quest.id}`} trailing="arrow">
                  {todayCount > 0 ? "Coba yang ini" : "Mulai misi"}
                </ButtonLink>
                {ranked.length > 1 && (
                  <Button variant="secondary" onClick={() => setOffset((o) => o + 1)}>
                    Ganti misi
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <h1 className="text-3xl">Belum ada misi yang cocok sekarang.</h1>
          )}
        </div>
        <div className="flex items-end gap-3 md:flex-col md:items-center md:text-center">
          <Mascot mood={mood} size={140} label="Kuncup" />
          <p className="rounded-3xl rounded-bl-md border-2 border-moss-300 bg-paper px-4 py-3 text-[0.97rem] md:rounded-bl-3xl md:rounded-t-md">
            {line}
          </p>
        </div>
      </section>

      <LessonSpotlight />

      <section className="flex flex-col items-start justify-between gap-4 rounded-[2rem] border border-dusk-300 bg-dusk-100 p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl">Psikotes &amp; Tes IQ</h2>
          <p className="mt-1 text-ink-soft">Latihan angka, kata, logika, dan gambar dengan pembahasan.</p>
        </div>
        <ButtonLink href="/psikotes" trailing="arrow">Mulai tes</ButtonLink>
      </section>

      <section aria-labelledby="duniamu">
        <div className="mb-4 flex items-end justify-between gap-4">
          <h2 id="duniamu" className="text-2xl sm:text-3xl">
            Duniamu
          </h2>
          <Link href="/worlds" className="font-bold text-moss-800 underline decoration-moss-300 decoration-2 underline-offset-4">
            Lihat peta dunia
          </Link>
        </div>
        <div className="stagger grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PLAYABLE_WORLDS.map((world) => {
            const id = world.id;
            const growth = growthOf(state, id);
            return (
              <Link key={world.id} href={`/worlds/${world.slug}`} className="group block">
                {game && (
                  <WorldScene
                    world={id}
                    growth={growth}
                    className={`aspect-[5/2] rounded-3xl border-2 ${world.ui.border} transition motion-safe:group-hover:-translate-y-0.5`}
                  />
                )}
                <div className="mt-3 flex items-baseline justify-between gap-3">
                  <h3 className="text-xl">{world.name}</h3>
                  <span className="text-sm text-ink-soft">{growth} misi selesai</span>
                </div>
                <p className="text-ink-soft">{world.tagline}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="overflow-hidden rounded-[2rem] border border-sky-300 bg-gradient-to-r from-sky-50 via-paper to-moss-50 p-6 sm:p-8">
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <div className="max-w-2xl">
            <p className="text-sm font-extrabold uppercase tracking-wider text-sky-700">Dunia penemuan baru</p>
            <h2 className="mt-2 text-3xl sm:text-4xl">Seberapa luas rasa ingin tahumu?</h2>
            <p className="mt-2 text-ink-soft">Jelajahi fakta hewan, tumbuhan, bumi, antariksa, dan sains melalui ensiklopedia interaktif serta permainan edukatif.</p>
          </div>
          <ButtonLink href="/wonder" trailing="arrow">Mulai menjelajah</ButtonLink>
        </div>
      </section>

      <section className="grid gap-8 border-t border-line pt-8 md:grid-cols-2">
        <div>
          <h2 className="text-xl">Perjalananmu</h2>
          {game ? (
            <>
              <p className="mt-2 text-ink-soft">
                Level {lvl.level} · {xp} XP. Poin ini hanya penanda usaha, bukan nilai kesehatan.
              </p>
              <div className="mt-3">
                <ProgressBar value={lvl.into} max={lvl.span} label={`Menuju level ${lvl.level + 1}`} />
              </div>
            </>
          ) : (
            <p className="mt-2 text-ink-soft">Gamifikasi dimatikan. Kamu bisa menyalakannya lagi di Profil.</p>
          )}
          <p className="mt-3 text-ink-soft">
            {week > 0 ? `${week} misi selesai dalam 7 hari terakhir.` : "Belum ada misi minggu ini, dan itu tidak apa-apa."}
          </p>
        </div>
        <div>
          <h2 className="text-xl">Butuh sesuatu sekarang?</h2>
          <p className="mt-2 text-ink-soft">Alat cepat, tanpa perlu menyelesaikan misi.</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <ButtonLink href="/tools/urge-pause" variant="secondary" icon="pause">
              Jeda 60 detik
            </ButtonLink>
            <ButtonLink href="/tools/task-breakdown" variant="secondary" icon="list">
              Pecah tugas
            </ButtonLink>
          </div>
        </div>
      </section>
    </div>
  );
}
