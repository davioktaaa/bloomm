import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonPlayer } from "@/components/LessonPlayer";
import { LESSONS, lessonById } from "@/lib/lessons";

export const dynamicParams = false;

export function generateStaticParams() {
  return LESSONS.map((l) => ({ id: l.id }));
}

export async function generateMetadata({ params }: PageProps<"/belajar/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: lessonById(id)?.title ?? "Pelajaran" };
}

export default async function LessonPage({ params }: PageProps<"/belajar/[id]">) {
  const { id } = await params;
  const lesson = lessonById(id);
  if (!lesson) notFound();
  return <LessonPlayer key={id} lesson={lesson} />;
}
