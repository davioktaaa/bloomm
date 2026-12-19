import Link from "next/link";
import { Icon } from "./Icon";
import { worldById, type Quest } from "@/lib/quests";

export function QuestRow({ quest, doneCount }: { quest: Quest; doneCount: number }) {
  const world = worldById(quest.world);
  return (
    <li>
      <Link
        href={`/quests/${quest.id}`}
        className="group flex items-start gap-4 rounded-2xl px-3 py-4 transition hover:bg-moss-50 sm:px-4"
      >
        <span className={`mt-0.5 grid size-10 shrink-0 place-items-center rounded-full ${world.ui.soft} ${world.ui.text}`}>
          <Icon name={quest.kind === "offline" ? "leaf" : "clock"} size={20} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-bold leading-snug">{quest.title}</span>
          <span className="block text-ink-soft">{quest.summary}</span>
          <span className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-soft">
            <span>{quest.minutes} menit</span>
            <span>{quest.kind === "offline" ? "Misi offline" : "Dikerjakan di sini"}</span>
            {doneCount > 0 && <span className="font-bold text-moss-800">Sudah {doneCount} kali</span>}
          </span>
        </span>
        <Icon name="arrow" className="mt-2 shrink-0 text-ink-soft transition motion-safe:group-hover:translate-x-1" />
      </Link>
    </li>
  );
}
