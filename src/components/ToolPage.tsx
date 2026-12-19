"use client";

import Link from "next/link";
import type { ToolSlug } from "@/lib/schema";
import { worldById } from "@/lib/quests";
import { TOOLS } from "./tools/registry";
import { WorldBadge } from "./WorldArt";
import { Icon } from "./Icon";

/** Alat berdiri sendiri: dipakai kapan saja, tanpa XP dan tanpa misi. */
export function ToolPage({ slug }: { slug: ToolSlug }) {
  const tool = TOOLS[slug];
  const world = worldById(tool.world);
  const Tool = tool.Component;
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
          <p className={`text-sm font-bold uppercase tracking-wider ${world.ui.text}`}>Alat bebas</p>
          <h1 className="text-3xl sm:text-4xl">{tool.title}</h1>
          <p className="mt-2 text-lg text-ink-soft">{tool.blurb}</p>
        </div>
      </header>
      <Tool />
    </div>
  );
}
