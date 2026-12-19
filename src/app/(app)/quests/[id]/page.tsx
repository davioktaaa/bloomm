import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QUESTS, questById } from "@/lib/quests";
import { QuestRunner } from "@/components/QuestRunner";

export const dynamicParams = false;

export function generateStaticParams() {
  return QUESTS.map((q) => ({ id: q.id }));
}

export async function generateMetadata({ params }: PageProps<"/quests/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: questById(id)?.title ?? "Misi" };
}

export default async function QuestPage({ params }: PageProps<"/quests/[id]">) {
  const { id } = await params;
  if (!questById(id)) notFound();
  return <QuestRunner id={id} />;
}
