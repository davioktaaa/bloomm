import type { Metadata } from "next";
import { AiSettings } from "@/components/AiSettings";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Pengaturan AI" };

export default function AiPage() {
  return (
    <>
      <PageTitle title="Pengaturan AI">Hubungkan Google Gemini untuk membuat materi dari topik pilihanmu. Status Connected hanya muncul setelah Google benar-benar menjawab.</PageTitle>
      <AiSettings />
    </>
  );
}
