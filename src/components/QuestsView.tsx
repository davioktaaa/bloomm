"use client";

import { useBloom } from "@/lib/store";
import { PLAYABLE_WORLDS, questsOfWorld } from "@/lib/quests";
import { PageTitle } from "./ui";
import { QuestRow } from "./QuestRow";

export function QuestsView() {
  const { state } = useBloom();
  const count = (id: string) => state.completions.filter((c) => c.id === id).length;
  return (
    <>
      <PageTitle eyebrow="Misi" title="Pilih langkah kecilmu">
        Semua misi bersifat fleksibel. Tidak ada tenggat, tidak ada hukuman kalau dilewati, dan kamu boleh mengulangnya.
      </PageTitle>
      <div className="space-y-12">
        {PLAYABLE_WORLDS.map((w) => (
          <section key={w.id} aria-labelledby={`w-${w.id}`}>
            <h2 id={`w-${w.id}`} className={`mb-2 inline-flex items-center rounded-full px-4 py-1 text-lg ${w.ui.soft} ${w.ui.text}`}>
              {w.name}
            </h2>
            <ul className="divide-y divide-line">
              {questsOfWorld(w.id as "brain" | "focus").map((q) => (
                <QuestRow key={q.id} quest={q} doneCount={count(q.id)} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
