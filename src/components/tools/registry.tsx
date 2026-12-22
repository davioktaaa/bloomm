import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { ToolSlug } from "@/lib/schema";
import type { WorldId } from "@/lib/quests";
import type { ToolProps } from "./helpers";

const ToolLoading = () => <div className="animate-pulse rounded-2xl bg-moss-50 p-6 text-sm text-ink-soft" role="status">Memuat alat…</div>;

const Boundaries = dynamic(() => import("./brain").then((module) => module.Boundaries), { loading: ToolLoading });
const HabitCheckin = dynamic(() => import("./brain").then((module) => module.HabitCheckin), { loading: ToolLoading });
const TriggerJournal = dynamic(() => import("./brain").then((module) => module.TriggerJournal), { loading: ToolLoading });
const UrgePause = dynamic(() => import("./brain").then((module) => module.UrgePause), { loading: ToolLoading });
const WeeklyReflection = dynamic(() => import("./brain").then((module) => module.WeeklyReflection), { loading: ToolLoading });
const CaffeineLog = dynamic(() => import("./sleep").then((module) => module.CaffeineLog), { loading: ToolLoading });
const MindUnload = dynamic(() => import("./sleep").then((module) => module.MindUnload), { loading: ToolLoading });
const Relaxation = dynamic(() => import("./sleep").then((module) => module.Relaxation), { loading: ToolLoading });
const SleepDiary = dynamic(() => import("./sleep").then((module) => module.SleepDiary), { loading: ToolLoading });
const SleepEdu = dynamic(() => import("./sleep").then((module) => module.SleepEdu), { loading: ToolLoading });
const SleepReview = dynamic(() => import("./sleep").then((module) => module.SleepReview), { loading: ToolLoading });
const SleepRoutine = dynamic(() => import("./sleep").then((module) => module.SleepRoutine), { loading: ToolLoading });
const FlashcardCreate = dynamic(() => import("./learn").then((module) => module.FlashcardCreate), { loading: ToolLoading });
const FlashcardReview = dynamic(() => import("./learn").then((module) => module.FlashcardReview), { loading: ToolLoading });
const LearningAnalytics = dynamic(() => import("./learn").then((module) => module.LearningAnalytics), { loading: ToolLoading });
const LearningCheck = dynamic(() => import("./learn").then((module) => module.LearningCheck), { loading: ToolLoading });
const StudyPlanner = dynamic(() => import("./learn").then((module) => module.StudyPlanner), { loading: ToolLoading });
const TeachMascot = dynamic(() => import("./learn").then((module) => module.TeachMascot), { loading: ToolLoading });
const DecisionRoom = dynamic(() => import("./compass").then((module) => module.DecisionRoom), { loading: ToolLoading });
const EmotionalJournal = dynamic(() => import("./compass").then((module) => module.EmotionalJournal), { loading: ToolLoading });
const FutureSelf = dynamic(() => import("./compass").then((module) => module.FutureSelf), { loading: ToolLoading });
const GoalMap = dynamic(() => import("./compass").then((module) => module.GoalMap), { loading: ToolLoading });
const InterestStrength = dynamic(() => import("./compass").then((module) => module.InterestStrength), { loading: ToolLoading });
const LifeCheck = dynamic(() => import("./compass").then((module) => module.LifeCheck), { loading: ToolLoading });
const OverthinkingDecoder = dynamic(() => import("./compass").then((module) => module.OverthinkingDecoder), { loading: ToolLoading });
const SmallWins = dynamic(() => import("./compass").then((module) => module.SmallWins), { loading: ToolLoading });
const ValuesExplorer = dynamic(() => import("./compass").then((module) => module.ValuesExplorer), { loading: ToolLoading });
const BintangJatuh = dynamic(() => import("./games").then((module) => module.BintangJatuh), { loading: ToolLoading });
const NapasBintang = dynamic(() => import("./games").then((module) => module.NapasBintang), { loading: ToolLoading });
const PasanganKartu = dynamic(() => import("./games").then((module) => module.PasanganKartu), { loading: ToolLoading });
const SortirNilai = dynamic(() => import("./games").then((module) => module.SortirNilai), { loading: ToolLoading });
const TukarCepat = dynamic(() => import("./games").then((module) => module.TukarCepat), { loading: ToolLoading });
const DistractionJournal = dynamic(() => import("./focus").then((module) => module.DistractionJournal), { loading: ToolLoading });
const FocusCheck = dynamic(() => import("./focus").then((module) => module.FocusCheck), { loading: ToolLoading });
const FocusReview = dynamic(() => import("./focus").then((module) => module.FocusReview), { loading: ToolLoading });
const FocusTimer = dynamic(() => import("./focus").then((module) => module.FocusTimer), { loading: ToolLoading });
const Intention = dynamic(() => import("./focus").then((module) => module.Intention), { loading: ToolLoading });
const TaskBreakdown = dynamic(() => import("./focus").then((module) => module.TaskBreakdown), { loading: ToolLoading });

export interface ToolDef {
  title: string;
  blurb: string;
  world: WorldId;
  Component: ComponentType<ToolProps>;
}

export const TOOLS: Record<ToolSlug, ToolDef> = {
  "habit-checkin": { title: "Catat kebiasaan layar", blurb: "Lihat pola penggunaan tanpa menilai.", world: "brain", Component: HabitCheckin },
  "trigger-journal": { title: "Jurnal pemicu scroll", blurb: "Kenali apa yang terjadi sebelum kamu mulai scroll.", world: "brain", Component: TriggerJournal },
  "urge-pause": { title: "Jeda 60 detik", blurb: "Amati dorongan sebelum memutuskan.", world: "brain", Component: UrgePause },
  boundaries: { title: "Batas digital kecil", blurb: "Pilih satu atau dua batas yang realistis.", world: "brain", Component: Boundaries },
  "weekly-reflection": { title: "Refleksi mingguan", blurb: "Ringkasan pola 7 hari terakhir.", world: "brain", Component: WeeklyReflection },
  "focus-check": { title: "Cek kesiapan fokus", blurb: "Kenali apa yang sedang menghalangi.", world: "focus", Component: FocusCheck },
  "task-breakdown": { title: "Pecah tugas", blurb: "Ubah tugas besar jadi langkah pertama yang kecil.", world: "focus", Component: TaskBreakdown },
  "focus-timer": { title: "Timer fokus fleksibel", blurb: "Durasi kamu yang tentukan. Berhenti kapan saja.", world: "focus", Component: FocusTimer },
  intention: { title: "Rencana Jika-Maka", blurb: "Siapkan respons untuk saat godaan muncul.", world: "focus", Component: Intention },
  "distraction-journal": { title: "Jurnal gangguan", blurb: "Catat apa yang menarik perhatianmu.", world: "focus", Component: DistractionJournal },
  "focus-review": { title: "Tinjau sesi fokus", blurb: "Apa yang membantu, apa yang mau diubah.", world: "focus", Component: FocusReview },
  "sleep-diary": { title: "Buku tidur", blurb: "Catat tidur semalam untuk melihat pola.", world: "dream", Component: SleepDiary },
  "caffeine-log": { title: "Kafein dan kebiasaan malam", blurb: "Lihat apa yang memengaruhi malammu.", world: "dream", Component: CaffeineLog },
  "sleep-routine": { title: "Rutinitas malam", blurb: "Pilih langkah kecil menjelang tidur.", world: "dream", Component: SleepRoutine },
  "mind-unload": { title: "Tuang isi kepala", blurb: "Pindahkan pikiran ke tulisan sebelum tidur.", world: "dream", Component: MindUnload },
  relaxation: { title: "Napas tenang 3 menit", blurb: "Napas pelan dengan panduan.", world: "dream", Component: Relaxation },
  "sleep-edu": { title: "Kebiasaan tidur sehat", blurb: "Enam kebiasaan umum yang didukung bukti.", world: "dream", Component: SleepEdu },
  "sleep-review": { title: "Tinjau tidurmu", blurb: "Ringkasan dari catatan tidurmu.", world: "dream", Component: SleepReview },
  "learning-check": { title: "Cek cara belajar", blurb: "Lihat teknik belajar yang kamu pakai.", world: "academy", Component: LearningCheck },
  "study-planner": { title: "Rencana belajar", blurb: "Susun sesi belajar yang disebar.", world: "academy", Component: StudyPlanner },
  "flashcard-create": { title: "Buat kartu belajar", blurb: "Satu pertanyaan, satu jawaban singkat.", world: "academy", Component: FlashcardCreate },
  "flashcard-review": { title: "Ulang kartu", blurb: "Latihan mengingat dengan jeda yang diatur.", world: "academy", Component: FlashcardReview },
  "teach-mascot": { title: "Ajari Kuncup", blurb: "Jelaskan konsep dengan katamu sendiri.", world: "academy", Component: TeachMascot },
  "learning-analytics": { title: "Tinjau belajarmu", blurb: "Ringkasan kartu dan rencana belajar.", world: "academy", Component: LearningAnalytics },
  "life-check": { title: "Cek arah hidup", blurb: "Berhenti sebentar dan lihat posisimu.", world: "compass", Component: LifeCheck },
  "values-explorer": { title: "Jelajah nilai", blurb: "Apa yang paling penting bagimu.", world: "compass", Component: ValuesExplorer },
  "interest-strength": { title: "Minat dan kekuatan", blurb: "Kenali apa yang membuatmu lupa waktu.", world: "compass", Component: InterestStrength },
  "overthinking-decoder": { title: "Urai overthinking", blurb: "Pisahkan yang bisa dan tidak bisa dikendalikan.", world: "compass", Component: OverthinkingDecoder },
  "decision-room": { title: "Ruang keputusan", blurb: "Pecah keputusan jadi bagian kecil.", world: "compass", Component: DecisionRoom },
  "small-wins": { title: "Kemenangan kecil", blurb: "Catat satu hal yang berhasil.", world: "compass", Component: SmallWins },
  "future-self": { title: "Surat dari dirimu nanti", blurb: "Pesan singkat dari lima tahun lagi.", world: "compass", Component: FutureSelf },
  "goal-map": { title: "Peta tujuan", blurb: "Tujuan jadi langkah-langkah kecil.", world: "compass", Component: GoalMap },
  "emotional-journal": { title: "Jurnal perasaan", blurb: "Beri nama pada apa yang kamu rasakan.", world: "compass", Component: EmotionalJournal },
  "game-tukar-cepat": { title: "Game: Tukar Cepat", blurb: "Pilih respons sehat saat dorongan muncul, melawan waktu.", world: "brain", Component: TukarCepat },
  "game-bintang-jatuh": { title: "Game: Bintang Jatuh", blurb: "Tangkap bintang, abaikan gelembung notifikasi.", world: "focus", Component: BintangJatuh },
  "game-napas-bintang": { title: "Game: Napas Bintang", blurb: "Atur napas untuk menangkap bintang.", world: "dream", Component: NapasBintang },
  "game-pasangan-kartu": { title: "Game: Pasangan Kartu", blurb: "Cocokkan kartu belajarmu sendiri.", world: "academy", Component: PasanganKartu },
  "game-sortir-nilai": { title: "Game: Sortir Nilai", blurb: "Sortir kartu nilai dengan cepat, pilih tiga terkuat.", world: "compass", Component: SortirNilai },
};
