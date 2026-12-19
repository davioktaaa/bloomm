import type { Metadata } from "next";
import Link from "next/link";
import { WORLDS } from "@/lib/quests";
import { WorldBadge } from "@/components/WorldArt";
import { Icon } from "@/components/Icon";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Peta dunia" };

export default function WorldsPage() {
  return (
    <>
      <PageTitle eyebrow="Peta dunia" title="Lima dunia, satu perjalanan">
        Dua dunia sudah bisa dikunjungi. Tiga lainnya sedang disiapkan dan akan dibuka bertahap setelah ditinjau ahli.
      </PageTitle>

      <ol className="relative mx-auto max-w-2xl space-y-6">
        <span aria-hidden="true" className="absolute bottom-10 left-[1.75rem] top-10 border-l-[3px] border-dashed border-moss-300 sm:left-[2.25rem]" />
        {WORLDS.map((w, i) => {
          const inner = (
            <div
              className={`relative flex items-center gap-5 rounded-3xl border-2 p-4 pr-5 sm:p-5 ${
                w.playable ? `${w.ui.border} ${w.ui.soft} shadow-soft` : "border-dashed border-line bg-paper"
              }`}
            >
              <WorldBadge world={w.id} size={64} />
              <div className="min-w-0 flex-1">
                <p className={`text-sm font-bold uppercase tracking-wider ${w.playable ? w.ui.text : "text-ink-soft"}`}>
                  {w.module}
                </p>
                <h2 className="text-xl sm:text-2xl">{w.name}</h2>
                <p className="text-ink-soft">{w.tagline}</p>
                <p className={`mt-2 inline-flex items-center gap-1.5 text-sm font-bold ${w.playable ? w.ui.text : "text-ink-soft"}`}>
                  {w.playable ? (
                    <>
                      <Icon name="check" size={16} /> Bisa dikunjungi
                    </>
                  ) : (
                    <>
                      <Icon name="lock" size={16} /> Dalam persiapan
                    </>
                  )}
                </p>
              </div>
              {w.playable && <Icon name="arrow" className="shrink-0 text-ink-soft" />}
            </div>
          );
          return (
            <li key={w.id} className={i % 2 ? "sm:ml-10" : "sm:mr-10"}>
              {w.playable ? (
                <Link href={`/worlds/${w.slug}`} className="block transition motion-safe:hover:-translate-y-0.5">
                  {inner}
                </Link>
              ) : (
                inner
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
}
