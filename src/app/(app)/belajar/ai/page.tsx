import type { Metadata } from "next";
import { Suspense } from "react";
import { AiLessonPage } from "@/components/AiLessons";

export const metadata: Metadata = { title: "Materi AI" };

export default function Page() {
  return (
    <Suspense>
      <AiLessonPage />
    </Suspense>
  );
}
