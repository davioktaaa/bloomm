"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Mascot, type Mood } from "./Mascot";
import { WorldBadge } from "./WorldArt";
import { Button, Callout, Chip } from "./ui";
import { emptyState, finishOnboarding } from "@/lib/store";
import { FOCUS_AREAS, type FocusArea } from "@/lib/schema";
import { FOLLOW_UPS, WORLDS, pickMainQuest, worldById } from "@/lib/quests";

type Step = "welcome" | "area" | "follow" | "later" | "privacy" | "mission";
type Choice = FocusArea | "unsure" | "skip";

const AREA_COPY: Record<FocusArea, { title: string; hint: string; world: (typeof WORLDS)[number]["id"] }> = {
  digital: { title: "Kebiasaan digital", hint: "Scroll terus, sulit berhenti, bosan tanpa ponsel", world: "brain" },
  fokus: { title: "Fokus", hint: "Mudah terdistraksi, sulit memulai atau menyelesaikan", world: "focus" },
  tidur: { title: "Tidur", hint: "Jadwal berantakan, sulit tertidur, sering lelah", world: "dream" },
  belajar: { title: "Cara belajar", hint: "Cepat lupa, belajar lama tapi hasilnya kurang", world: "academy" },
  arah: { title: "Arah hidup", hint: "Bingung tujuan, merasa tertinggal", world: "compass" },
};

const MASCOT_LINE: Record<Step, { mood: Mood; text: string }> = {
  welcome: { mood: "cheer", text: "Hai, aku Kuncup! Aku akan menemanimu menumbuhkan dunia kecil, selangkah demi selangkah." },
  area: { mood: "happy", text: "Satu pertanyaan saja dulu. Jawabannya boleh apa saja, termasuk “belum tahu”." },
  follow: { mood: "calm", text: "Satu pertanyaan lagi, dan ini boleh dilewati." },
  later: { mood: "calm", text: "Dunia itu masih kami siapkan. Sambil menunggu, ada dua dunia yang sudah bisa kamu kunjungi." },
  privacy: { mood: "calm", text: "Sebelum mulai, ini soal datamu." },
  mission: { mood: "cheer", text: "Ini misi pertamamu. Kecil dan aman, kamu bisa mencobanya sekarang atau nanti." },
};

export function OnboardingFlow() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("welcome");
  const [choice, setChoice] = useState<Choice | null>(null);
  const [follow, setFollow] = useState<string | null>(null);
  const [age, setAge] = useState(false);

  const area: FocusArea | null = choice && (FOCUS_AREAS as readonly string[]).includes(choice) ? (choice as FocusArea) : null;
  const followUp = area ? FOLLOW_UPS[area] : undefined;
  const unplayable = !!area && !WORLDS.find((w) => w.area === area)?.playable;

  const firstQuest = useMemo(() => {
    const s = emptyState();
    s.profile.focusArea = area;
    s.profile.followUp = follow;
    return pickMainQuest(s, new Date());
  }, [area, follow]);

  const finish = (to: string) => {
    finishOnboarding(area, follow);
    router.push(to);
  };

  const afterArea = () => {
    if (followUp) setStep("follow");
    else if (unplayable) setStep("later");
    else setStep("privacy");
  };

  const line = MASCOT_LINE[step];
  // Urutan langkah yang benar-benar akan dilalui pengguna ini.
  const shown: Step[] = ["welcome", "area", ...(followUp ? (["follow"] as Step[]) : []), ...(unplayable && !followUp ? (["later"] as Step[]) : []), "privacy", "mission"];
  const idx = Math.max(0, shown.indexOf(step));

  return (
    <div>
      <div className="mb-6 flex items-end gap-4">
        <Mascot mood={line.mood} size={104} className="shrink-0" />
        <p className="relative mb-2 rounded-3xl rounded-bl-md border-2 border-moss-300 bg-paper px-5 py-3 text-lg">
          <span className="sr-only">Kuncup berkata: </span>
          {line.text}
        </p>
      </div>

      <p className="mb-3 text-sm font-bold text-ink-soft" aria-live="polite">
        Langkah {idx + 1} dari {shown.length}
      </p>

      {step === "welcome" && (
        <div className="rise space-y-4">
          <p className="text-ink-soft">
            Pengenalan ini sekitar dua menit. Tidak ada jawaban yang benar atau salah, dan kamu bisa berhenti kapan saja.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => setStep("area")} icon="arrow">
              Ayo mulai
            </Button>
            <Button
              variant="quiet"
              onClick={() => {
                setChoice("skip");
                setStep("privacy");
              }}
            >
              Lewati pengenalan
            </Button>
          </div>
        </div>
      )}

      {step === "area" && (
        <div className="rise">
          <fieldset>
            <legend className="font-display text-2xl font-bold sm:text-3xl">Apa yang paling ingin kamu perbaiki sekarang?</legend>
            <div className="mt-5 space-y-2.5">
              {FOCUS_AREAS.map((a) => (
                <label key={a} className="block cursor-pointer">
                  <input type="radio" name="area" className="peer sr-only" checked={choice === a} onChange={() => setChoice(a)} />
                  <span className="flex items-center gap-4 rounded-2xl border-2 border-line bg-paper px-4 py-3 transition peer-checked:border-moss-700 peer-checked:bg-moss-50 peer-focus-visible:ring-4 peer-focus-visible:ring-moss-300">
                    <WorldBadge world={AREA_COPY[a].world} size={44} />
                    <span className="flex-1">
                      <span className="block font-bold">{AREA_COPY[a].title}</span>
                      <span className="block text-sm text-ink-soft">{AREA_COPY[a].hint}</span>
                    </span>
                    {choice === a && <span className="text-sm font-bold text-moss-800">Dipilih</span>}
                  </span>
                </label>
              ))}
              {(["unsure", "skip"] as const).map((c) => (
                <label key={c} className="block cursor-pointer">
                  <input type="radio" name="area" className="peer sr-only" checked={choice === c} onChange={() => setChoice(c)} />
                  <span className="flex items-center justify-between rounded-2xl border-2 border-dashed border-line px-4 py-3 font-semibold transition peer-checked:border-moss-700 peer-checked:bg-moss-50 peer-focus-visible:ring-4 peer-focus-visible:ring-moss-300">
                    {c === "unsure" ? "Belum tahu" : "Tidak ingin menjawab"}
                    {choice === c && <span className="text-sm font-bold text-moss-800">Dipilih</span>}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={afterArea} disabled={!choice} icon="arrow">
              Lanjut
            </Button>
            <Button variant="quiet" onClick={() => { setChoice("skip"); setStep("privacy"); }}>
              Lewati
            </Button>
          </div>
        </div>
      )}

      {step === "follow" && followUp && (
        <div className="rise">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">{followUp.q}</h2>
          <div className="mt-5 flex flex-wrap gap-2.5">
            {followUp.options.map((o) => (
              <Chip key={o.label} selected={follow === o.label} onClick={() => setFollow(follow === o.label ? null : o.label)}>
                {o.label}
              </Chip>
            ))}
            <Chip selected={follow === "belum tahu"} onClick={() => setFollow(follow === "belum tahu" ? null : "belum tahu")}>
              Belum tahu
            </Chip>
            <Chip selected={follow === "tidak ingin menjawab"} onClick={() => setFollow(follow === "tidak ingin menjawab" ? null : "tidak ingin menjawab")}>
              Tidak ingin menjawab
            </Chip>
          </div>
          <p className="mt-4 text-sm text-ink-soft">
            Jawaban ini hanya dipakai untuk memilih misi pertama yang disarankan. Kamu tidak perlu memilih salah satunya.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={() => setStep("privacy")} icon="arrow">
              {follow ? "Lanjut" : "Lewati"}
            </Button>
          </div>
        </div>
      )}

      {step === "later" && area && (
        <div className="rise space-y-4">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">{worldById(AREA_COPY[area].world).name} belum dibuka</h2>
          <p className="text-ink-soft">
            Pilihanmu ({AREA_COPY[area].title.toLowerCase()}) kami catat di perangkatmu. Di versi awal ini kamu bisa mulai dari Brain
            Forest dan Focus Kingdom.
          </p>
          {area === "tidur" && (
            <Callout title="Soal tidur">
              Kalau sulit tidur terasa mengganggu aktivitasmu atau berlangsung lama, bicarakan dengan tenaga kesehatan. Aplikasi ini
              belum punya modul tidur dan tidak bisa menilai penyebabnya.
            </Callout>
          )}
          <Button onClick={() => setStep("privacy")} icon="arrow">
            Lanjut
          </Button>
        </div>
      )}

      {step === "privacy" && (
        <div className="rise space-y-4">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">Soal datamu</h2>
          <ul className="space-y-2 text-ink-soft">
            <li>Catatanmu tersimpan di perangkat ini. Kamu tidak perlu akun.</li>
            <li>Jawabanmu tadi hanya dipakai untuk memilih misi, bukan untuk menilai atau mendiagnosis.</li>
            <li>Kamu bisa mengekspor atau menghapus semuanya kapan saja dari halaman Profil.</li>
            <li>Data kesehatan tidak dijual dan tidak dipakai untuk iklan.</li>
          </ul>
          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-line bg-paper p-4">
            <input type="checkbox" className="mt-1 size-5 accent-[#3e6b4f]" checked={age} onChange={(e) => setAge(e.target.checked)} />
            <span>Aku berusia 16 tahun atau lebih.</span>
          </label>
          <p className="text-sm text-ink-soft">
            Untuk pengguna di bawah 16 tahun, kami belum menyediakan versi dengan persetujuan orang tua. Silakan kembali bersama pendamping
            dewasa nanti.
          </p>
          <Button onClick={() => setStep("mission")} disabled={!age} icon="arrow">
            Mengerti, lanjut
          </Button>
        </div>
      )}

      {step === "mission" && firstQuest && (
        <div className="rise space-y-5">
          <div className="rounded-3xl border-2 border-moss-300 bg-moss-50 p-6">
            <p className="text-sm font-bold uppercase tracking-wider text-moss-700">Misi pertama · {firstQuest.minutes} menit</p>
            <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">{firstQuest.title}</h2>
            <p className="mt-2 text-ink-soft">{firstQuest.summary}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => finish(`/quests/${firstQuest.id}`)} icon="arrow">
              Coba sekarang
            </Button>
            <Button variant="secondary" onClick={() => finish("/home")}>
              Nanti saja
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
