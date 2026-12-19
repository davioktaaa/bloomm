import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PLAYABLE_WORLDS, worldBySlug } from "@/lib/quests";
import { WorldView } from "@/components/WorldView";

export const dynamicParams = false;

export function generateStaticParams() {
  return PLAYABLE_WORLDS.map((w) => ({ world: w.slug }));
}

export async function generateMetadata({ params }: PageProps<"/worlds/[world]">): Promise<Metadata> {
  const { world } = await params;
  return { title: worldBySlug(world)?.name ?? "Dunia" };
}

export default async function WorldPage({ params }: PageProps<"/worlds/[world]">) {
  const { world } = await params;
  const w = worldBySlug(world);
  if (!w || !w.playable) notFound();
  return <WorldView world={w.id as "brain" | "focus"} />;
}
