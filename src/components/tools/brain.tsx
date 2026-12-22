"use client";

import { useEffect, useState } from "react";
import { Button, Callout, Chip, ChipGroup, TextArea, TextInput } from "../ui";
import { useBloom } from "@/lib/store";
import { entriesOf, triggerCounts } from "@/lib/insights";
import { QUESTS } from "@/lib/quests";
import { defineTool, toggle } from "./helpers";

// ---------- Digital Habit Check-in ----------
const HOURS = ["Kurang dari 1 jam", "1–2 jam", "3–4 jam", "5 jam atau lebih", "Tidak tahu", "Tidak ingin menjawab"];
const CONTROL = ["Sulit sekali dikendalikan", "Agak sulit", "Campur aduk", "Cukup terkendali", "Terasa terkendali"];
const MOMENTS = ["Pagi", "Siang", "Sore", "Malam", "Menjelang tidur", "Saat belajar atau bekerja"];

export const HabitCheckin = defineTool(function HabitCheckinForm({ api }) {
  const [hours, setHours] = useState<string | null>(null);
  const [control, setControl] = useState<number | null>(null);
  const [moments, setMoments] = useState<string[]>([]);
  const [apps, setApps] = useState("");
  return (
    <form
      className="space-y-7"
      onSubmit={(e) => {
        e.preventDefault();
        api.submit("habit-checkin", { hours, control, moments, apps }, [apps]);
      }}
    >
      <ChipGroup label="Kira-kira berapa lama layar ponselmu terpakai untuk hiburan atau scroll hari ini?" hint="Perkiraan kasar saja. Boleh tidak tahu.">
        {HOURS.map((h) => (
          <Chip key={h} selected={hours === h} onClick={() => setHours(hours === h ? null : h)}>
            {h}
          </Chip>
        ))}
      </ChipGroup>
      <ChipGroup label="Seberapa terkendali rasanya hari ini?">
        {CONTROL.map((c, i) => (
          <Chip key={c} selected={control === i + 1} onClick={() => setControl(control === i + 1 ? null : i + 1)}>
            {i + 1} · {c}
          </Chip>
        ))}
      </ChipGroup>
      <ChipGroup label="Kapan paling sering terjadi?" hint="Boleh pilih lebih dari satu.">
        {MOMENTS.map((m) => (
          <Chip key={m} selected={moments.includes(m)} onClick={() => setMoments(toggle(moments, m))}>
            {m}
          </Chip>
        ))}
      </ChipGroup>
      <TextInput label="Aplikasi yang paling menyedot waktu (opsional)" value={apps} onChange={setApps} maxLength={120} />
      <Button type="submit">Simpan catatan</Button>
    </form>
  );
});

// ---------- Scroll Trigger Journal ----------
const TRIGGERS = ["Bosan", "Stres atau cemas", "Merasa sepi", "Menghindari tugas", "Kebiasaan tangan", "Ada notifikasi", "Lelah", "Lainnya"];
const AFTER = ["Lebih lega", "Biasa saja", "Menyesal sedikit", "Lupa waktu", "Lebih lelah"];

export const TriggerJournal = defineTool(function TriggerJournalForm({ api }) {
  const [triggers, setTriggers] = useState<string[]>([]);
  const [feeling, setFeeling] = useState("");
  const [after, setAfter] = useState<string | null>(null);
  return (
    <form
      className="space-y-7"
      onSubmit={(e) => {
        e.preventDefault();
        api.submit("trigger-journal", { triggers, feeling, after }, [feeling]);
      }}
    >
      <ChipGroup label="Terakhir kali kamu membuka aplikasi tanpa rencana, apa yang sedang terjadi?" hint="Pilih yang paling terasa. Boleh lebih dari satu.">
        {TRIGGERS.map((t) => (
          <Chip key={t} selected={triggers.includes(t)} onClick={() => setTriggers(toggle(triggers, t))}>
            {t}
          </Chip>
        ))}
      </ChipGroup>
      <TextArea label="Apa yang kamu rasakan tepat sebelumnya? (opsional)" value={feeling} onChange={setFeeling} placeholder="Tulis seperlunya saja" />
      <ChipGroup label="Setelah selesai scroll, rasanya bagaimana?">
        {AFTER.map((a) => (
          <Chip key={a} selected={after === a} onClick={() => setAfter(after === a ? null : a)}>
            {a}
          </Chip>
        ))}
      </ChipGroup>
      <p className="text-sm text-ink-soft">Pemicu bukan kesalahanmu. Ini hanya cara melihat pola.</p>
      <Button type="submit" disabled={triggers.length === 0 && !after && !feeling.trim()}>
        Simpan catatan
      </Button>
    </form>
  );
});

// ---------- Urge Pause ----------
const DURATION_MS = 60_000;
const URGE_AFTER = ["Lebih lemah", "Sama saja", "Lebih kuat"];
const URGE_CHOICE = ["Tidak membuka aplikasi", "Membuka dengan sadar", "Mengganti dengan aktivitas lain"];

export const UrgePause = defineTool(function UrgePauseForm({ api }) {
  const [phase, setPhase] = useState<"ready" | "running" | "after">("ready");
  const [start, setStart] = useState(0);
  const [now, setNow] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [urge, setUrge] = useState<string | null>(null);
  const [choice, setChoice] = useState<string | null>(null);

  useEffect(() => {
    if (phase !== "running") return;
    const id = setInterval(() => {
      const n = Date.now();
      setNow(n);
      if (n - start >= DURATION_MS) {
        setSeconds(60);
        setPhase("after");
      }
    }, 250);
    return () => clearInterval(id);
  }, [phase, start]);

  if (phase === "ready") {
    return (
      <div className="space-y-5">
        <p className="text-lg">
          Saat dorongan membuka aplikasi muncul, tunggu satu menit dulu. Kamu tidak perlu melawannya, cukup perhatikan
          bagaimana ia berubah.
        </p>
        <Button
          icon="play"
          onClick={() => {
            const n = Date.now();
            setStart(n);
            setNow(n);
            setPhase("running");
          }}
        >
          Mulai jeda 60 detik
        </Button>
      </div>
    );
  }

  if (phase === "running") {
    const elapsed = Math.min(DURATION_MS, now - start);
    const left = Math.ceil((DURATION_MS - elapsed) / 1000);
    const cue = Math.floor(elapsed / 5000) % 2 === 0 ? "Tarik napas pelan…" : "Hembuskan perlahan…";
    return (
      <div className="space-y-6 text-center">
        <div className="mx-auto grid size-52 place-items-center">
          <div className="breathe grid size-52 place-items-center rounded-full border-2 border-moss-300 bg-moss-100">
            <span className="font-display text-5xl font-bold tabular-nums text-moss-800">{left}</span>
          </div>
        </div>
        <p className="text-xl font-semibold" aria-live="off">
          {cue}
        </p>
        <p className="mx-auto max-w-sm text-ink-soft">Perhatikan di mana dorongan itu terasa di tubuhmu. Biarkan ia naik, lalu turun sendiri.</p>
        <Button
          variant="secondary"
          onClick={() => {
            setSeconds(Math.round((Date.now() - start) / 1000));
            setPhase("after");
          }}
        >
          Selesai lebih awal
        </Button>
      </div>
    );
  }

  return (
    <form
      className="space-y-7"
      onSubmit={(e) => {
        e.preventDefault();
        api.submit("urge-pause", { seconds, urge, choice });
      }}
    >
      <Callout title={seconds >= 60 ? "Satu menit selesai" : `Kamu menjeda ${seconds} detik`}>Setiap jeda, sependek apa pun, tetap latihan yang nyata.</Callout>
      <ChipGroup label="Dorongannya sekarang…">
        {URGE_AFTER.map((u) => (
          <Chip key={u} selected={urge === u} onClick={() => setUrge(urge === u ? null : u)}>
            {u}
          </Chip>
        ))}
      </ChipGroup>
      <ChipGroup label="Aku memilih…" hint="Semua pilihan boleh. Ini hanya untuk melihat pola.">
        {URGE_CHOICE.map((c) => (
          <Chip key={c} selected={choice === c} onClick={() => setChoice(choice === c ? null : c)}>
            {c}
          </Chip>
        ))}
      </ChipGroup>
      <Button type="submit">Simpan</Button>
    </form>
  );
});

// ---------- Digital Boundaries Planner ----------
const IDEAS = [
  "Matikan notifikasi aplikasi sosial",
  "Ponsel di ruangan lain saat belajar",
  "Tanpa ponsel 30 menit sebelum tidur",
  "Pindahkan aplikasi yang paling menyedot waktu dari layar utama",
  "Mode senyap saat sesi fokus",
  "Pasang batas waktu aplikasi",
];
const WHEN = ["Hari ini", "Besok", "Akhir pekan"];

export const Boundaries = defineTool(function BoundariesForm({ api }) {
  const [picks, setPicks] = useState<string[]>([]);
  const [custom, setCustom] = useState("");
  const [when, setWhen] = useState<string | null>(null);
  const total = picks.length;
  return (
    <form
      className="space-y-7"
      onSubmit={(e) => {
        e.preventDefault();
        const all = custom.trim() ? [...picks, custom.trim()] : picks;
        api.submit("boundaries", { picks: all, when }, [custom]);
      }}
    >
      <ChipGroup label="Batas kecil mana yang terasa paling mungkin kamu coba?" hint="Pilih maksimal dua. Mulai kecil lebih awet daripada mulai besar.">
        {IDEAS.map((i) => (
          <Chip key={i} selected={picks.includes(i)} disabled={!picks.includes(i) && total >= 2} onClick={() => setPicks(toggle(picks, i))}>
            {i}
          </Chip>
        ))}
      </ChipGroup>
      <TextInput label="Atau tulis batasmu sendiri (opsional)" value={custom} onChange={setCustom} maxLength={140} />
      <ChipGroup label="Kapan mau mencoba?">
        {WHEN.map((w) => (
          <Chip key={w} selected={when === w} onClick={() => setWhen(when === w ? null : w)}>
            {w}
          </Chip>
        ))}
      </ChipGroup>
      <Button type="submit" disabled={picks.length === 0 && !custom.trim()}>
        Simpan rencana
      </Button>
    </form>
  );
});

// ---------- Weekly Digital Reflection ----------
export const WeeklyReflection = defineTool(function WeeklyReflectionForm({ api }) {
  const { state } = useBloom();
  const [now] = useState(() => new Date());
  const [good, setGood] = useState("");
  const [next, setNext] = useState("");

  const week = state.entries.filter((e) => now.getTime() - new Date(e.at).getTime() < 7 * 86_400_000);
  const checkins = week.filter((e) => e.type === "habit-checkin").length;
  const pauses = week.filter((e) => e.type === "urge-pause").length;
  const triggers = triggerCounts(entriesOf(state, "trigger-journal", now, 7)).slice(0, 3);
  const offline = state.completions.filter((c) => {
    const q = QUESTS.find((x) => x.id === c.id);
    return q?.kind === "offline" && q.world === "brain" && now.getTime() - new Date(c.at).getTime() < 7 * 86_400_000;
  }).length;
  const empty = checkins + pauses + triggers.length + offline === 0;

  return (
    <form
      className="space-y-7"
      onSubmit={(e) => {
        e.preventDefault();
        api.submit("weekly-reflection", { good, next, checkins, pauses, offline }, [good, next]);
      }}
    >
      <section aria-label="Ringkasan 7 hari terakhir" className="rounded-2xl bg-moss-50 p-5">
        <h3 className="text-xl">7 hari terakhir</h3>
        {empty ? (
          <p className="mt-2 text-ink-soft">Belum banyak catatan minggu ini, dan itu tidak apa-apa. Kamu tetap bisa refleksi dari ingatanmu.</p>
        ) : (
          <ul className="mt-2 space-y-1 text-ink-soft">
            <li>{checkins} catatan kebiasaan layar</li>
            <li>{pauses} kali jeda sebelum membuka aplikasi</li>
            <li>{offline} misi offline selesai</li>
            {triggers.length > 0 && (
              <li>Pemicu yang paling sering kamu catat: {triggers.map(([t, n]) => `${t} (${n})`).join(", ")}</li>
            )}
          </ul>
        )}
        <p className="mt-3 text-sm text-ink-soft">Angka ini hanya cerminan catatanmu. Ia bukan penilaian, dan tidak bisa menjelaskan sebab-akibat.</p>
      </section>
      <TextArea label="Satu hal yang berjalan cukup baik minggu ini" value={good} onChange={setGood} />
      <TextArea label="Satu hal kecil yang mau dicoba minggu depan" value={next} onChange={setNext} />
      <Button type="submit">Simpan refleksi</Button>
    </form>
  );
});
