import type { ComponentType } from "react";
import type { ToolSlug } from "@/lib/schema";
import type { ToolProps } from "./helpers";
import { ActivityDeck, Boundaries, HabitCheckin, TriggerJournal, UrgePause, WeeklyReflection } from "./brain";
import { DistractionJournal, EnvBuilder, FocusCheck, FocusReview, FocusTimer, Intention, TaskBreakdown } from "./focus";

export interface ToolDef {
  title: string;
  blurb: string;
  world: "brain" | "focus";
  Component: ComponentType<ToolProps>;
}

export const TOOLS: Record<ToolSlug, ToolDef> = {
  "habit-checkin": { title: "Catat kebiasaan layar", blurb: "Lihat pola penggunaan tanpa menilai.", world: "brain", Component: HabitCheckin },
  "trigger-journal": { title: "Jurnal pemicu scroll", blurb: "Kenali apa yang terjadi sebelum kamu mulai scroll.", world: "brain", Component: TriggerJournal },
  "urge-pause": { title: "Jeda 60 detik", blurb: "Amati dorongan sebelum memutuskan.", world: "brain", Component: UrgePause },
  boundaries: { title: "Batas digital kecil", blurb: "Pilih satu atau dua batas yang realistis.", world: "brain", Component: Boundaries },
  "weekly-reflection": { title: "Refleksi mingguan", blurb: "Ringkasan pola 7 hari terakhir.", world: "brain", Component: WeeklyReflection },
  "activity-deck": { title: "Kartu kegiatan pengganti", blurb: "Ide kegiatan sesuai waktu, energi, dan tempatmu.", world: "brain", Component: ActivityDeck },
  "focus-check": { title: "Cek kesiapan fokus", blurb: "Kenali apa yang sedang menghalangi.", world: "focus", Component: FocusCheck },
  "task-breakdown": { title: "Pecah tugas", blurb: "Ubah tugas besar jadi langkah pertama yang kecil.", world: "focus", Component: TaskBreakdown },
  "focus-timer": { title: "Timer fokus fleksibel", blurb: "Durasi kamu yang tentukan. Berhenti kapan saja.", world: "focus", Component: FocusTimer },
  intention: { title: "Rencana Jika-Maka", blurb: "Siapkan respons untuk saat godaan muncul.", world: "focus", Component: Intention },
  "distraction-journal": { title: "Jurnal gangguan", blurb: "Catat apa yang menarik perhatianmu.", world: "focus", Component: DistractionJournal },
  "focus-review": { title: "Tinjau sesi fokus", blurb: "Apa yang membantu, apa yang mau diubah.", world: "focus", Component: FocusReview },
  "env-builder": { title: "Rancang ruang belajar", blurb: "Siapkan lingkungan supaya lebih mudah mulai.", world: "focus", Component: EnvBuilder },
};
