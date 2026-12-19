"use client";

import { useEffect, useState } from "react";
import { Button, Callout, Chip, ChipGroup, ProgressBar, TextArea, TextInput } from "../ui";
import { useBloom } from "@/lib/store";
import { entriesOf, focusStats, latestEntry, within } from "@/lib/insights";
import { defineTool, toggle } from "./helpers";

// ---------- Focus Check-in + Why Can't I Focus? ----------
const ENERGY = ["Sangat lelah", "Agak lelah", "Biasa", "Cukup segar", "Segar"];
const OBSTACLES = [
  "Mengantuk atau lelah",
  "Tugas belum jelas",
  "Ruangan berisik",
  "Stres atau cemas",
  "Tergoda ponsel",
  "Terlalu banyak tugas",
  "Tidak tahu mulai dari mana",
];

const TIPS: Record<string, string> = {
  "Mengantuk atau lelah": "Istirahat sebentar boleh jadi langkah yang tepat: minum air, berdiri, atau jalan tiga menit. Kalau sering lelah berat, itu layak dibicarakan dengan tenaga kesehatan.",
  "Tugas belum jelas": "Coba tulis tugasnya dalam satu kalimat, lalu pecah jadi langkah pertama. Alat “Pecah tugas” membantu.",
  "Ruangan berisik": "Pindah tempat atau pakai penutup telinga. Misi “Rapikan ruang belajar” membantu mengatur lingkungan.",
  "Stres atau cemas": "Tarik napas pelan beberapa kali dulu, lalu pilih satu hal kecil saja. Alat “Jeda 60 detik” bisa dipakai.",
  "Tergoda ponsel": "Taruh ponsel di luar jangkauan tangan dan buat rencana “Jika-Maka” untuk saat godaan muncul.",
  "Terlalu banyak tugas": "Pilih satu saja yang paling kecil atau paling mendesak. Sisanya boleh menunggu.",
  "Tidak tahu mulai dari mana": "Mulai dengan langkah lima menit: buka dokumennya dan tulis judul atau satu kalimat pertama.",
};

export const FocusCheck = defineTool(function FocusCheckForm({ api }) {
  const [energy, setEnergy] = useState<number | null>(null);
  const [obstacles, setObstacles] = useState<string[]>([]);
  const [task, setTask] = useState("");
  const [showTips, setShowTips] = useState(false);

  if (showTips) {
    return (
      <div className="space-y-6">
        <h3 className="text-2xl">Hal yang bisa dicoba</h3>
        {energy !== null && energy <= 2 && (
          <Callout title="Energimu sedang rendah">Sesi pendek 5–10 menit, atau istirahat dulu, sama-sama pilihan yang masuk akal.</Callout>
        )}
        {obstacles.length === 0 ? (
          <p className="text-ink-soft">Tidak ada hambatan yang kamu pilih. Kalau begitu, mulai dari langkah kecil pertama saja.</p>
        ) : (
          <ul className="space-y-4">
            {obstacles.map((o) => (
              <li key={o} className="rounded-2xl border-2 border-line bg-paper p-4">
                <p className="font-bold">{o}</p>
                <p className="mt-1 text-ink-soft">{TIPS[o]}</p>
              </li>
            ))}
          </ul>
        )}
        <p className="text-sm text-ink-soft">
          Ini bukan penilaian atau diagnosis. Kesulitan fokus bisa punya banyak sebab. Kalau terus berlanjut dan mengganggu aktivitasmu,
          pertimbangkan bicara dengan psikolog atau dokter.
        </p>
        <Button onClick={() => api.submit("focus-check", { energy, obstacles, task }, [task])}>Simpan dan lanjut</Button>
      </div>
    );
  }

  return (
    <form
      className="space-y-7"
      onSubmit={(e) => {
        e.preventDefault();
        setShowTips(true);
      }}
    >
      <ChipGroup label="Seberapa berenergi kamu sekarang?">
        {ENERGY.map((l, i) => (
          <Chip key={l} selected={energy === i + 1} onClick={() => setEnergy(energy === i + 1 ? null : i + 1)}>
            {i + 1} · {l}
          </Chip>
        ))}
      </ChipGroup>
      <ChipGroup label="Apa yang paling terasa menghalangi?" hint="Boleh pilih lebih dari satu, atau tidak ada.">
        {OBSTACLES.map((o) => (
          <Chip key={o} selected={obstacles.includes(o)} onClick={() => setObstacles(toggle(obstacles, o))}>
            {o}
          </Chip>
        ))}
      </ChipGroup>
      <TextInput label="Tugas yang ingin kamu selesaikan (opsional)" value={task} onChange={setTask} maxLength={140} />
      <Button type="submit">Lihat hal yang bisa dicoba</Button>
    </form>
  );
});

// ---------- Task Breakdown ----------
export const TaskBreakdown = defineTool(function TaskBreakdownForm({ api }) {
  const [task, setTask] = useState("");
  const [steps, setSteps] = useState(["", "", ""]);
  const [error, setError] = useState("");

  const setStep = (i: number, v: string) => setSteps(steps.map((s, j) => (j === i ? v : s)));

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        const clean = steps.map((s) => s.trim()).filter(Boolean);
        if (!task.trim() || clean.length === 0) {
          setError("Tulis tugasnya dan minimal satu langkah dulu ya.");
          return;
        }
        api.submit("task-breakdown", { task: task.trim(), steps: clean, first: clean[0] }, [task, ...clean]);
      }}
    >
      <TextInput label="Tugas besar apa yang terasa berat?" value={task} onChange={setTask} placeholder="Contoh: mengerjakan laporan praktikum" maxLength={140} />
      <div>
        <p className="mb-1 text-base font-bold">Pecah jadi langkah-langkah kecil</p>
        <p className="mb-3 text-sm text-ink-soft">Langkah pertama harus cukup kecil untuk dimulai dalam 5 menit, misalnya “buka dokumen dan tulis judul”.</p>
        <ol className="space-y-3">
          {steps.map((s, i) => (
            <li key={i}>
              <TextInput
                label={i === 0 ? "Langkah 1 (mulai dari sini)" : `Langkah ${i + 1}`}
                value={s}
                onChange={(v) => setStep(i, v)}
                maxLength={140}
              />
            </li>
          ))}
        </ol>
        {steps.length < 8 && (
          <Button variant="quiet" icon="plus" className="mt-2" onClick={() => setSteps([...steps, ""])}>
            Tambah langkah
          </Button>
        )}
      </div>
      {error && (
        <p role="alert" className="font-bold text-blush-700">
          {error}
        </p>
      )}
      <Button type="submit">Simpan</Button>
    </form>
  );
});

// ---------- Adaptive Focus Timer ----------
const PRESETS = [5, 10, 15, 25, 45];
const RATING = ["Sulit fokus", "Agak sulit", "Lumayan", "Cukup fokus", "Sangat fokus"];
const DISTRACTIONS = ["Tidak ada", "1–2 kali", "3 kali atau lebih"];

const mmss = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

export const FocusTimer = defineTool(function FocusTimerForm({ api }) {
  const { state } = useBloom();
  const [now0] = useState(() => new Date());
  const lastCheck = latestEntry(state, "focus-check");
  const lowEnergy = !!lastCheck && within(lastCheck.at, now0, 0.25) && typeof lastCheck.data.energy === "number" && lastCheck.data.energy <= 2;
  const lastBreakdown = latestEntry(state, "task-breakdown");
  const suggestedLabel = lastBreakdown && within(lastBreakdown.at, now0, 1) && typeof lastBreakdown.data.first === "string" ? lastBreakdown.data.first : null;

  const [phase, setPhase] = useState<"setup" | "run" | "review">("setup");
  const [planned, setPlanned] = useState(lowEnergy ? 10 : 15);
  const [custom, setCustom] = useState("");
  const [label, setLabel] = useState("");
  const [running, setRunning] = useState(false);
  const [acc, setAcc] = useState(0);
  const [seg, setSeg] = useState(0);
  const [now, setNow] = useState(0);
  const [rating, setRating] = useState<number | null>(null);
  const [distractions, setDistractions] = useState<string | null>(null);

  const target = planned * 60_000;
  const elapsed = acc + (running ? now - seg : 0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const n = Date.now();
      setNow(n);
      if (acc + (n - seg) >= target) {
        setAcc(target);
        setRunning(false);
        setPhase("review");
      }
    }, 250);
    return () => clearInterval(id);
  }, [running, acc, seg, target]);

  const begin = () => {
    const n = Date.now();
    setSeg(n);
    setNow(n);
    setRunning(true);
    setPhase("run");
  };

  if (phase === "setup") {
    return (
      <div className="space-y-7">
        {lowEnergy && <Callout title="Tadi kamu bilang energimu rendah">Kami mulai dari sesi 10 menit. Kamu bebas mengubahnya, atau istirahat dulu.</Callout>}
        <TextInput label="Apa yang mau dikerjakan? (opsional)" value={label} onChange={setLabel} maxLength={120} />
        {suggestedLabel && !label && (
          <Chip selected={false} onClick={() => setLabel(suggestedLabel)}>
            Pakai langkah pertamamu: {suggestedLabel}
          </Chip>
        )}
        <ChipGroup label="Berapa menit?" hint="Pilih yang terasa mungkin. Kamu bisa berhenti kapan saja tanpa hukuman.">
          {PRESETS.map((m) => (
            <Chip key={m} selected={planned === m && !custom} onClick={() => { setPlanned(m); setCustom(""); }}>
              {m} menit
            </Chip>
          ))}
        </ChipGroup>
        <TextInput
          label="Atau durasi sendiri (1–120 menit)"
          value={custom}
          inputMode="numeric"
          maxLength={3}
          onChange={(v) => {
            const clean = v.replace(/\D/g, "");
            setCustom(clean);
            const n = Number(clean);
            if (n >= 1 && n <= 120) setPlanned(n);
          }}
        />
        <Button icon="play" onClick={begin}>
          Mulai {planned} menit
        </Button>
      </div>
    );
  }

  if (phase === "run") {
    return (
      <div className="space-y-6 text-center">
        {label && <p className="text-lg text-ink-soft">{label}</p>}
        <p className="font-display text-7xl font-bold tabular-nums text-sun-700" aria-live="off">
          {mmss(target - elapsed)}
        </p>
        <div className="mx-auto max-w-sm">
          <ProgressBar value={Math.min(elapsed, target)} max={target} label="Kemajuan sesi" />
        </div>
        <p className="text-ink-soft">{running ? "Satu hal saja. Kalau pikiranmu melayang, kembali pelan-pelan." : "Dijeda. Lanjut kalau sudah siap."}</p>
        <div className="flex flex-wrap justify-center gap-3">
          {running ? (
            <Button
              variant="secondary"
              icon="pause"
              onClick={() => {
                setAcc(acc + (Date.now() - seg));
                setRunning(false);
              }}
            >
              Jeda
            </Button>
          ) : (
            <Button
              icon="play"
              onClick={() => {
                const n = Date.now();
                setSeg(n);
                setNow(n);
                setRunning(true);
              }}
            >
              Lanjut
            </Button>
          )}
          <Button
            variant="secondary"
            onClick={() => {
              setAcc(elapsed);
              setRunning(false);
              setPhase("review");
            }}
          >
            Selesai sekarang
          </Button>
        </div>
      </div>
    );
  }

  const actualMin = Math.round((elapsed / 60_000) * 10) / 10;
  return (
    <form
      className="space-y-7"
      onSubmit={(e) => {
        e.preventDefault();
        api.submit("focus-timer", { label, plannedMin: planned, actualMin, rating, distractions }, [label]);
      }}
    >
      <div role="status">
        <Callout title={elapsed >= target ? "Sesimu selesai" : "Kamu berhenti lebih awal, dan itu tidak apa-apa"}>
          Kamu fokus sekitar {actualMin} menit. Setiap menit tetap dihitung.
        </Callout>
      </div>
      <ChipGroup label="Seberapa fokus rasanya?">
        {RATING.map((r, i) => (
          <Chip key={r} selected={rating === i + 1} onClick={() => setRating(rating === i + 1 ? null : i + 1)}>
            {i + 1} · {r}
          </Chip>
        ))}
      </ChipGroup>
      <ChipGroup label="Seberapa sering perhatianmu tergoda pergi?">
        {DISTRACTIONS.map((d) => (
          <Chip key={d} selected={distractions === d} onClick={() => setDistractions(distractions === d ? null : d)}>
            {d}
          </Chip>
        ))}
      </ChipGroup>
      <Button type="submit">Simpan sesi</Button>
    </form>
  );
});

// ---------- Implementation Intention ----------
const PRESET_PLANS = [
  { if: "aku tergoda membuka ponsel saat belajar", then: "aku taruh ponsel di ruangan lain dan lanjut 5 menit lagi" },
  { if: "aku merasa tugasnya terlalu besar", then: "aku tulis satu langkah pertama dan kerjakan 5 menit saja" },
  { if: "aku mulai mengantuk", then: "aku berdiri, minum air, dan jalan 3 menit" },
  { if: "pikiranku mulai melayang", then: "aku tulis di kertas lalu kembali ke tugas" },
];

export const Intention = defineTool(function IntentionForm({ api }) {
  const [cond, setCond] = useState("");
  const [act, setAct] = useState("");
  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        api.submit("intention", { if: cond.trim(), then: act.trim() }, [cond, act]);
      }}
    >
      <p className="text-ink-soft">Tentukan sebelumnya apa yang akan kamu lakukan saat situasi tertentu muncul, supaya kamu tidak perlu memutuskan di tengah godaan.</p>
      <ChipGroup label="Butuh contoh? Pilih satu lalu ubah sesukamu.">
        {PRESET_PLANS.map((p) => (
          <Chip
            key={p.if}
            selected={cond === p.if && act === p.then}
            onClick={() => {
              setCond(p.if);
              setAct(p.then);
            }}
          >
            Jika {p.if}
          </Chip>
        ))}
      </ChipGroup>
      <TextInput label="Jika…" value={cond} onChange={setCond} placeholder="situasi yang biasanya mengganggu" maxLength={160} />
      <TextInput label="Maka aku akan…" value={act} onChange={setAct} placeholder="satu tindakan kecil yang jelas" maxLength={160} />
      <Button type="submit" disabled={!cond.trim() || !act.trim()}>
        Simpan rencana
      </Button>
    </form>
  );
});

// ---------- Distraction Journal ----------
const KINDS = ["Notifikasi", "Pikiran melayang", "Orang lain", "Lapar atau haus", "Bosan", "Kebisingan", "Lainnya"];
const RECOVERY = ["Langsung kembali", "Butuh beberapa menit", "Berhenti sesi dulu"];

export const DistractionJournal = defineTool(function DistractionForm({ api }) {
  const [kinds, setKinds] = useState<string[]>([]);
  const [recovery, setRecovery] = useState<string | null>(null);
  const [note, setNote] = useState("");
  return (
    <form
      className="space-y-7"
      onSubmit={(e) => {
        e.preventDefault();
        api.submit("distraction-journal", { kinds, recovery, note }, [note]);
      }}
    >
      <ChipGroup label="Apa yang menarik perhatianmu?" hint="Boleh pilih lebih dari satu.">
        {KINDS.map((k) => (
          <Chip key={k} selected={kinds.includes(k)} onClick={() => setKinds(toggle(kinds, k))}>
            {k}
          </Chip>
        ))}
      </ChipGroup>
      <ChipGroup label="Lalu apa yang terjadi?">
        {RECOVERY.map((r) => (
          <Chip key={r} selected={recovery === r} onClick={() => setRecovery(recovery === r ? null : r)}>
            {r}
          </Chip>
        ))}
      </ChipGroup>
      <TextArea label="Catatan (opsional)" value={note} onChange={setNote} rows={2} />
      <Button type="submit" disabled={kinds.length === 0 && !recovery && !note.trim()}>
        Simpan catatan
      </Button>
    </form>
  );
});

// ---------- Focus Review ----------
export const FocusReview = defineTool(function FocusReviewForm({ api }) {
  const { state } = useBloom();
  const [now] = useState(() => new Date());
  const stats = focusStats(entriesOf(state, "focus-timer", now, 7));
  const [helped, setHelped] = useState("");
  const [change, setChange] = useState("");
  return (
    <form
      className="space-y-7"
      onSubmit={(e) => {
        e.preventDefault();
        api.submit("focus-review", { helped, change, sessions: stats.sessions, minutes: stats.minutes }, [helped, change]);
      }}
    >
      <section aria-label="Ringkasan sesi fokus" className="rounded-2xl bg-sun-100 p-5">
        <h3 className="text-xl">7 hari terakhir</h3>
        {stats.sessions === 0 ? (
          <p className="mt-2 text-ink-soft">Belum ada sesi fokus tercatat. Kamu tetap bisa menulis refleksi dari pengalamanmu belajar atau bekerja belakangan ini.</p>
        ) : (
          <p className="mt-2 text-ink-soft">
            {stats.sessions} sesi, total sekitar {stats.minutes} menit
            {stats.avgRating ? `, rata-rata rasa fokus ${stats.avgRating.toFixed(1)} dari 5` : ""}. Angka ini hanya cerminan catatanmu.
          </p>
        )}
      </section>
      <TextArea label="Apa yang membantumu fokus?" value={helped} onChange={setHelped} />
      <TextArea label="Apa satu hal yang mau diubah?" value={change} onChange={setChange} />
      <Button type="submit">Simpan tinjauan</Button>
    </form>
  );
});

// ---------- Focus Environment Builder ----------
const ENV_ITEMS = [
  "Ponsel di luar jangkauan tangan",
  "Meja bersih dari barang yang tidak perlu",
  "Air minum sudah siap",
  "Cahaya cukup terang",
  "Kebisingan dikurangi (ruang tenang atau headphone)",
  "Notifikasi disenyapkan",
  "Posisi duduk nyaman",
  "Alat dan bahan sudah di dekat",
];

export const EnvBuilder = defineTool(function EnvBuilderForm({ api }) {
  const [picks, setPicks] = useState<string[]>([]);
  const [annoying, setAnnoying] = useState("");
  const [fix, setFix] = useState("");
  return (
    <form
      className="space-y-7"
      onSubmit={(e) => {
        e.preventDefault();
        api.submit("env-builder", { picks, annoying: annoying.trim(), fix: fix.trim() }, [annoying, fix]);
      }}
    >
      <ChipGroup label="Apa yang mau kamu siapkan sebelum mulai?" hint="Pilih yang terasa mungkin sekarang. Tidak perlu semuanya.">
        {ENV_ITEMS.map((i) => (
          <Chip key={i} selected={picks.includes(i)} onClick={() => setPicks(toggle(picks, i))}>
            {i}
          </Chip>
        ))}
      </ChipGroup>
      <TextInput label="Apa satu hal yang paling mengganggu di ruangmu? (opsional)" value={annoying} onChange={setAnnoying} maxLength={140} />
      <TextInput label="Satu cara kecil untuk mengurangi itu (opsional)" value={fix} onChange={setFix} maxLength={140} />
      <Button type="submit" disabled={picks.length === 0 && !annoying.trim() && !fix.trim()}>
        Simpan rancangan
      </Button>
    </form>
  );
});
