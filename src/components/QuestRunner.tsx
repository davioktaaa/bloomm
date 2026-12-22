"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { completeQuest, skipQuest, updateQuestChecklist, useBloom } from "@/lib/store";
import { REVIEW_STATUS, growthOf, isChecklistComplete, questById, worldById } from "@/lib/quests";
import { TOOLS } from "./tools/registry";
import { Button, Callout, Chip, ChipGroup } from "./ui";
import { Icon } from "./Icon";
import { Mascot } from "./Mascot";
import { WorldBadge } from "./WorldArt";

type Stage = "intro" | "doing" | "reflect" | "done";
const HELPFUL = ["Tidak membantu", "Sedikit", "Cukup", "Lumayan", "Sangat membantu"];

export function QuestRunner({ id }: { id: string }) {
  const quest = questById(id)!;
  const world = worldById(quest.world);
  const router = useRouter();
  const { state } = useBloom();
  const [stage, setStage] = useState<Stage>("intro");
  const [rating, setRating] = useState<number | null>(null);
  const [earned, setEarned] = useState(false);
  const steps = quest.steps ?? [];
  const [checked, setChecked] = useState<boolean[]>(() => {
    const saved = state.questProgress.find((progress) => progress.id === id)?.checked ?? [];
    return steps.map((_, index) => saved[index] === true);
  });
  const completedSteps = checked.filter(Boolean).length;
  const checklistComplete = isChecklistComplete(steps.length, checked);

  const exit = () => router.push("/home");
  const Tool = quest.tool ? TOOLS[quest.tool].Component : null;
  const game = state.settings.gamification;

  const finish = () => {
    // Guard against duplicate completion (double click, stale tab, or revisit).
    setEarned(completeQuest(quest.id, rating));
    setStage("done");
  };

  if (quest.gate && !quest.gate(state)) {
    return (
      <div className="mx-auto max-w-xl space-y-5">
        <h1 className="text-3xl">{quest.title}</h1>
        <Callout title="Misi belum tersedia">Selesaikan aktivitas prasyarat terlebih dahulu. Misi ini akan muncul saat bahan yang dibutuhkan sudah tersedia.</Callout>
        <Button onClick={() => router.push("/quests")} icon="back">Kembali ke daftar misi</Button>
      </div>
    );
  }

  if (stage === "done") {
    const growth = growthOf(state, quest.world);
    return (
      <div className="rise mx-auto max-w-xl text-center">
        <div className="grid place-items-center">
          <Mascot mood="cheer" size={150} label="Kuncup bersorak" />
        </div>
        <h1 className="mt-4 text-3xl sm:text-4xl">Misi selesai</h1>
        <p className="mt-3 text-lg text-ink-soft">
          {game && earned
            ? `+${quest.xp} XP, dan ${world.name} bertumbuh sedikit (${growth} misi selesai di sini).`
            : game
              ? `Misi ini sudah pernah diselesaikan; langkah hari ini tetap berarti, tanpa XP tambahan. ${world.name} tetap menunggu tanpa tuntutan.`
              : "Langkah kecil ini sudah tercatat. Terima kasih sudah meluangkan waktu."}
        </p>
        <p className="mt-2 text-ink-soft">Kalau mau berhenti sekarang, itu cukup. Dunia ini akan menunggu tanpa tuntutan.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button onClick={exit} icon="home">
            Kembali ke Beranda
          </Button>
          <Button variant="secondary" onClick={() => router.push("/quests")}>
            Lihat misi lain
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <nav aria-label="Jejak halaman" className="mb-5">
        <Link href={`/worlds/${world.slug}`} className="inline-flex items-center gap-1.5 font-bold text-moss-800 hover:underline">
          <Icon name="back" size={18} /> {world.name}
        </Link>
      </nav>

      <header className="mb-8 flex items-start gap-4">
        <WorldBadge world={world.id} size={56} />
        <div>
          <p className={`text-sm font-bold uppercase tracking-wider ${world.ui.text}`}>
            {quest.minutes} menit · {quest.kind === "offline" ? "Misi offline" : "Dikerjakan di sini"}
          </p>
          <h1 className="text-3xl sm:text-4xl">{quest.title}</h1>
          <p className="mt-2 text-lg text-ink-soft">{quest.summary}</p>
        </div>
      </header>

      {stage === "intro" && (
        <div className="space-y-6">
          <section className="rounded-2xl bg-moss-50 p-5">
            <h2 className="text-xl">Kenapa ini membantu</h2>
            <p className="mt-1 text-ink-soft">{quest.why}</p>
            <p className="mt-3 text-sm text-ink-soft">
              <strong>Dasar metode:</strong> {quest.basis}. <strong>Status konten:</strong> {REVIEW_STATUS}.
            </p>
          </section>
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={() => setStage("doing")} icon="arrow">
              Mulai
            </Button>
            <Button
              variant="secondary"
              icon="skip"
              onClick={() => {
                skipQuest(quest.id);
                exit();
              }}
            >
              Lewati hari ini
            </Button>
            <Button variant="quiet" onClick={exit}>
              Nanti saja
            </Button>
          </div>
          <p className="text-sm text-ink-soft">Melewati misi tidak mengurangi apa pun.</p>
        </div>
      )}

      {stage === "doing" && Tool && <Tool onDone={() => setStage("reflect")} onExit={exit} />}

      {stage === "doing" && !Tool && (
        <div className="space-y-6">
          <Callout title="Kamu boleh menutup halaman ini">Lakukan misinya di dunia nyata, lalu kembali ke sini untuk menandainya selesai.</Callout>
          <ol className="space-y-3">
            {steps.map((s, i) => (
              <li key={s}>
                <label className="flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-line bg-paper p-4 has-[:checked]:border-moss-500 has-[:checked]:bg-moss-50">
                  <input
                    type="checkbox"
                    className="mt-1 size-5 shrink-0 accent-[#3e6b4f]"
                    checked={checked[i]}
                    onChange={() => {
                      const next = checked.map((c, j) => (j === i ? !c : c));
                      setChecked(next);
                      updateQuestChecklist(quest.id, next);
                    }}
                  />
                  <span>{s}</span>
                </label>
              </li>
            ))}
          </ol>
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm font-semibold text-ink-soft">
              <span>Progres langkah</span>
              <span aria-live="polite">{completedSteps} dari {steps.length} selesai</span>
            </div>
            <div
              role="progressbar"
              aria-label="Progres checklist misi"
              aria-valuemin={0}
              aria-valuemax={steps.length}
              aria-valuenow={completedSteps}
              className="h-2.5 overflow-hidden rounded-full bg-moss-100"
            >
              <div className="h-full rounded-full bg-moss-600 transition-[width] motion-safe:duration-200" style={{ width: `${steps.length ? (completedSteps / steps.length) * 100 : 0}%` }} />
            </div>
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => setStage("reflect")} icon="check" disabled={!checklistComplete} aria-describedby={!checklistComplete ? "checklist-hint" : undefined}>
                Sudah kulakukan
              </Button>
              <Button variant="quiet" onClick={exit}>
                Belum, nanti saja
              </Button>
            </div>
            {!checklistComplete && (
              <p className="text-sm text-ink-soft" id="checklist-hint">Centang semua langkah di atas untuk melanjutkan. Kamu tetap bisa keluar dan menyelesaikannya nanti.</p>
            )}
          </div>
        </div>
      )}

      {stage === "reflect" && (
        <div className="space-y-6">
          <ChipGroup label="Seberapa terasa membantu misi ini?" hint="Boleh dikosongkan.">
            {HELPFUL.map((l, i) => (
              <Chip key={l} selected={rating === i + 1} onClick={() => setRating(rating === i + 1 ? null : i + 1)}>
                {i + 1} · {l}
              </Chip>
            ))}
          </ChipGroup>
          <Button onClick={finish} icon="check">
            Selesaikan misi
          </Button>
        </div>
      )}

      {stage === "doing" && Tool && (
        <p className="mt-8">
          <button type="button" onClick={exit} className="font-bold text-ink-soft underline underline-offset-4 hover:text-ink">
            Keluar tanpa menyelesaikan
          </button>
        </p>
      )}
    </div>
  );
}
