"use client";

import { useMemo, useState } from "react";
import { removeEntry, useBloom } from "@/lib/store";
import { questById } from "@/lib/quests";
import { describeEntry, entriesOf, focusStats, triggerCounts, within } from "@/lib/insights";
import { formatDate, formatTime } from "@/lib/util";
import { TOOLS } from "./tools/registry";
import { Mascot } from "./Mascot";
import { Button, PageTitle } from "./ui";
import { Icon } from "./Icon";

interface Item {
  key: string;
  at: string;
  kind: "quest" | "entry";
  title: string;
  detail: string;
  entryId?: string;
}

const PAGE = 30;

export function JourneyView() {
  const { state } = useBloom();
  const now = useMemo(() => new Date(), []);
  const [shown, setShown] = useState(PAGE);

  const items: Item[] = [
    ...state.completions.map((c, i) => ({
      key: `c${i}-${c.at}`,
      at: c.at,
      kind: "quest" as const,
      title: `Misi selesai: ${questById(c.id)?.title ?? c.id}`,
      detail: "",
    })),
    ...state.entries.map((e) => ({
      key: e.id,
      at: e.at,
      kind: "entry" as const,
      title: TOOLS[e.type].title,
      detail: describeEntry(e),
      entryId: e.id,
    })),
  ].sort((a, b) => (a.at < b.at ? 1 : -1));

  const weekCompletions = state.completions.filter((c) => within(c.at, now, 7));
  const weekEntries = state.entries.filter((e) => within(e.at, now, 7));
  const weekQuests = weekCompletions.length;
  const weekNotes = weekEntries.length;
  const activityCounts = new Map<string, number>();
  for (const entry of weekEntries) activityCounts.set(entry.type, (activityCounts.get(entry.type) ?? 0) + 1);
  const mostUsed = [...activityCounts.entries()].sort((a, b) => b[1] - a[1])[0];
  const mostHelpful = [...weekCompletions].filter((completion) => completion.rating !== null).sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))[0];
  const focus = focusStats(entriesOf(state, "focus-timer", now, 7));
  const triggers = triggerCounts(entriesOf(state, "trigger-journal", now, 7)).slice(0, 3);

  if (items.length === 0) {
    return (
      <>
        <PageTitle eyebrow="Perjalanan" title="Perjalananmu" />
        <div className="grid place-items-center py-10 text-center">
          <Mascot mood="calm" size={130} />
          <p className="mt-4 max-w-sm text-lg text-ink-soft">Belum ada jejak di sini. Perjalananmu akan muncul setelah misi atau catatan pertama, tidak perlu terburu-buru.</p>
        </div>
      </>
    );
  }

  const dayOf = (at: string) => new Date(at).toDateString();
  return (
    <>
      <PageTitle eyebrow="Perjalanan" title="Perjalananmu">
        Jejak langkah kecilmu. Ringkasan ini hanya cerminan catatanmu, bukan penilaian dan bukan penjelasan sebab-akibat.
      </PageTitle>

      <section aria-label="Ringkasan 7 hari" className="mb-10 grid gap-6 rounded-3xl bg-moss-50 p-6 sm:grid-cols-3">
        <div>
          <p className="font-display text-4xl font-bold text-moss-800">{weekQuests}</p>
          <p className="text-ink-soft">misi selesai dalam 7 hari</p>
        </div>
        <div>
          <p className="font-display text-4xl font-bold text-moss-800">{weekNotes}</p>
          <p className="text-ink-soft">catatan dalam 7 hari</p>
        </div>
        <div>
          <p className="font-display text-4xl font-bold text-moss-800">{focus.minutes}</p>
          <p className="text-ink-soft">menit sesi fokus tercatat</p>
        </div>
        {triggers.length > 0 && (
          <p className="text-ink-soft sm:col-span-3">
            Pemicu scroll yang paling sering kamu catat: {triggers.map(([t, n]) => `${t} (${n})`).join(", ")}.
          </p>
        )}
      </section>

      <section aria-labelledby="weekly-recap" className="mb-10 rounded-3xl border border-line bg-paper p-6">
        <p className="text-xs font-extrabold uppercase tracking-widest text-moss-700">WEEKLY RECAP</p>
        <h2 id="weekly-recap" className="mt-1 text-2xl">Hal yang terlihat minggu ini</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <h3 className="font-bold">Aktivitas paling sering</h3>
            <p className="mt-1 text-sm text-ink-soft">{mostUsed ? `${TOOLS[mostUsed[0] as keyof typeof TOOLS]?.title ?? mostUsed[0]} · ${mostUsed[1]} catatan` : "Belum ada aktivitas yang tercatat minggu ini."}</p>
          </div>
          <div>
            <h3 className="font-bold">Yang berhasil dilakukan</h3>
            <p className="mt-1 text-sm text-ink-soft">{weekQuests ? `${weekQuests} misi diselesaikan. ${weekCompletions.slice(0, 2).map((completion) => questById(completion.id)?.title ?? completion.id).join("; ")}` : "Belum ada misi yang dicatat minggu ini, dan itu tidak mengurangi progresmu."}</p>
          </div>
          <div>
            <h3 className="font-bold">Aktivitas yang terasa membantu</h3>
            <p className="mt-1 text-sm text-ink-soft">{mostHelpful ? `${questById(mostHelpful.id)?.title ?? mostHelpful.id} · penilaian ${mostHelpful.rating}/5 dari refleksimu.` : "Belum ada refleksi bantuan minggu ini. Kamu boleh memberi penilaian saat menyelesaikan misi berikutnya."}</p>
          </div>
          <div>
            <h3 className="font-bold">Ide minggu berikutnya</h3>
            <p className="mt-1 text-sm text-ink-soft">{mostUsed ? `Jika aktivitas ${TOOLS[mostUsed[0] as keyof typeof TOOLS]?.title ?? mostUsed[0]} terasa cocok, kamu bisa mengulanginya atau mencoba satu aktivitas pelengkap. Pilih sesuai energimu.` : "Pilih satu aktivitas kecil yang terasa relevan. Tidak ada target wajib atau streak."}</p>
          </div>
        </div>
      </section>

      <ol className="space-y-1">
        {items.slice(0, shown).map((it, i, arr) => {
          const header = i === 0 || dayOf(it.at) !== dayOf(arr[i - 1].at);
          return (
            <li key={it.key}>
              {header && <h2 className="mb-2 mt-8 text-lg text-ink-soft first:mt-0">{formatDate(it.at)}</h2>}
              <div className="flex items-start gap-3 rounded-2xl px-3 py-3 hover:bg-paper">
                <span className={`mt-0.5 grid size-9 shrink-0 place-items-center rounded-full ${it.kind === "quest" ? "bg-moss-100 text-moss-800" : "bg-sky-100 text-sky-700"}`}>
                  <Icon name={it.kind === "quest" ? "check" : "list"} size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold leading-snug">{it.title}</p>
                  {it.detail && <p className="break-words text-ink-soft">{it.detail}</p>}
                  <p className="text-sm text-ink-soft">{formatTime(it.at)}</p>
                </div>
                {it.entryId && (
                  <button
                    type="button"
                    aria-label={`Hapus catatan ${it.title}`}
                    onClick={() => removeEntry(it.entryId!)}
                    className="grid size-11 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-blush-100 hover:text-blush-700"
                  >
                    <Icon name="trash" size={20} />
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      {items.length > shown && (
        <div className="mt-6">
          <Button variant="secondary" onClick={() => setShown(shown + PAGE)}>
            Tampilkan lebih banyak
          </Button>
        </div>
      )}
    </>
  );
}
