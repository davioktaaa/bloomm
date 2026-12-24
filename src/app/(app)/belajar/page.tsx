import type { Metadata } from "next";
import { AiLessonMaker } from "@/components/AiLessons";
import { LessonLibrary } from "@/components/LessonList";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Pelajaran" };

export default function LessonsPage() {
  return (
    <>
      <PageTitle title="Pelajaran 3 menit">
        Geser kartunya, jawab kuisnya, lalu praktikkan. Soal yang salah muncul lagi sampai kamu bisa. Isinya masih draf dan belum ditinjau ahli.
      </PageTitle>
      <AiLessonMaker />
      <LessonLibrary />
    </>
  );
}
