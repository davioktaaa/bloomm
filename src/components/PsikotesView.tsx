"use client";

import { useEffect, useRef, useState } from "react";
import { BANK_SIZE, CATEGORIES, KRAEPELIN, MODES, PSIKOTES_KEY, buildTest, iqEstimate, parseHistory, practiceMode, seeded, type Figure, type Mode, type Question } from "@/lib/psikotes";
import { useStored } from "@/lib/useStored";
import { burstAt } from "@/lib/fx";
import { Kraepelin } from "./Kraepelin";
import { Button, Callout, PageTitle, ProgressBar } from "./ui";

const LETTERS = ["A", "B", "C", "D"];
const SHAPE_NAME = { circle: "lingkaran", square: "persegi", triangle: "segitiga", diamond: "belah ketupat" };
const FILL_NAME = { solid: "penuh", empty: "kosong", half: "arsir muda" };
const GROUP_TONE = { Numerik: "bg-sun-100 text-sun-700", Verbal: "bg-sky-100 text-sky-700", Logika: "bg-dusk-100 text-dusk-700", Visual: "bg-moss-100 text-moss-800" };

const describe = (f: Figure) => (f.kind === "shapes" ? `${f.count} ${SHAPE_NAME[f.shape]} ${FILL_NAME[f.fill]}` : `bentuk ${f.cells.length} kotak: ${f.cells.map(([x, y]) => `${x + 1},${y + 1}`).join(" ")}`);

function FigureSvg({ figure }: { figure: Figure }) {
  if (figure.kind === "cells") {
    const w = Math.max(...figure.cells.map((c) => c[0])) + 1, h = Math.max(...figure.cells.map((c) => c[1])) + 1;
    const u = 90 / Math.max(w, h, 4);
    return (
      <svg viewBox="0 0 100 100" className="h-full w-full text-moss-700" aria-hidden="true">
        {figure.cells.map(([x, y]) => <rect key={`${x}-${y}`} x={50 - (w * u) / 2 + x * u} y={50 - (h * u) / 2 + y * u} width={u} height={u} fill="currentColor" stroke="#fff" strokeWidth="2" />)}
      </svg>
    );
  }
  const { shape, count, fill } = figure;
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full text-moss-800" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const cx = 50 + (i - (count - 1) / 2) * 31;
        const p = { fill: fill === "empty" ? "none" : "currentColor", fillOpacity: fill === "half" ? 0.3 : 1, stroke: "currentColor", strokeWidth: 4 };
        if (shape === "circle") return <circle key={i} cx={cx} cy={50} r={12} {...p} />;
        if (shape === "square") return <rect key={i} x={cx - 11} y={39} width={22} height={22} {...p} />;
        if (shape === "triangle") return <path key={i} d={`M${cx} 37L${cx + 13} 61H${cx - 13}Z`} {...p} />;
        return <path key={i} d={`M${cx} 35L${cx + 12} 50L${cx} 65L${cx - 12} 50Z`} {...p} />;
      })}
    </svg>
  );
}

function QuestionBody({ q, picked, reveal, onPick }: { q: Question; picked: number | null; reveal: boolean; onPick?: (i: number, el: Element) => void }) {
  return (
    <div>
      <p className="text-lg font-bold">{q.prompt}</p>
      {q.stem && <p className="mt-3 break-words rounded-2xl bg-cream px-4 py-6 text-center font-display text-2xl font-bold sm:text-3xl">{q.stem}</p>}
      {q.grid && (
        <div className={`mx-auto mt-3 grid gap-2 rounded-2xl bg-cream p-3 ${q.grid.length === 9 ? "max-w-xs grid-cols-3" : "max-w-36 grid-cols-1"}`}>
          {q.grid.map((f, i) => (
            <div key={i} role="img" aria-label={f ? describe(f) : "kotak yang dicari"} className="grid aspect-square place-items-center rounded-xl border-2 border-line bg-paper">
              {f ? <FigureSvg figure={f} /> : <span className="font-display text-4xl text-sun-700">?</span>}
            </div>
          ))}
        </div>
      )}
      <div className={`mt-4 grid gap-3 ${q.grid ? "grid-cols-2 sm:grid-cols-4" : "sm:grid-cols-2"}`}>
        {q.choices.map((c, i) => {
          const right = reveal && i === q.answer, wrong = reveal && picked === i && i !== q.answer;
          return (
            <button
              key={i}
              type="button"
              disabled={reveal || !onPick}
              aria-pressed={picked === i}
              aria-label={c.figure ? `Pilihan ${LETTERS[i]}: ${describe(c.figure)}${right ? ", benar" : wrong ? ", salah" : ""}` : undefined}
              onClick={(e) => onPick?.(i, e.currentTarget)}
              className={`flex min-h-14 min-w-0 items-center gap-3 rounded-2xl border-2 p-3 text-left font-bold transition motion-safe:active:scale-95 ${c.figure ? "flex-col" : ""} ${
                right ? "border-moss-700 bg-moss-100 pop" : wrong ? "border-blush-600 bg-blush-100 shake" : picked === i ? "border-moss-700 bg-moss-50" : "border-line bg-paper enabled:hover:border-moss-500"
              }`}
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-moss-100 text-sm text-moss-800">{right ? "✓" : wrong ? "✕" : LETTERS[i]}</span>
              {c.figure ? <span className="aspect-square w-full max-w-24"><FigureSvg figure={c.figure} /></span> : <span className="min-w-0 break-words">{c.text}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
type Answers = (number | null)[];

function Runner({ mode, questions, onFinish, onExit }: { mode: Mode; questions: Question[]; onFinish: (answers: Answers, seconds: number) => void; onExit: () => void }) {
  const [start] = useState(() => Date.now());
  const [now, setNow] = useState(start);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>(() => questions.map(() => null));
  const [confirm, setConfirm] = useState<"finish" | "exit" | null>(null);
  const latest = useRef(answers);
  const done = useRef(false);
  const limit = mode.minutes * 60;
  const left = Math.max(0, limit - Math.floor((now - start) / 1000));

  const finish = () => {
    if (done.current) return;
    done.current = true;
    onFinish(latest.current, Math.min(limit, Math.round((Date.now() - start) / 1000)));
  };
  const finishRef = useRef(finish);
  useEffect(() => { finishRef.current = finish; });
  useEffect(() => {
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t - start >= limit * 1000) finishRef.current();
    }, 500);
    return () => clearInterval(id);
  }, [start, limit]);

  const q = questions[index];
  const picked = answers[index];
  const last = index === questions.length - 1;
  const empty = answers.filter((a) => a === null).length;
  const choose = (i: number, el: Element) => {
    const next = answers.map((a, n) => (n === index ? i : a));
    latest.current = next;
    setAnswers(next);
    if (mode.feedback && i === q.answer) burstAt(el, "#6fa37c");
  };
  const go = (n: number) => { setIndex(n); setConfirm(null); };

  return (
    <section className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center justify-between gap-3">
        <Button variant="quiet" onClick={() => setConfirm("exit")}>Keluar</Button>
        <p className="font-bold">{mode.name}</p>
        <p role="timer" aria-label="Sisa waktu" className={`rounded-full px-4 py-2 font-bold tabular-nums ${left < 60 ? "bg-blush-100 text-blush-700" : "bg-moss-100 text-moss-800"}`}>{clock(left)}</p>
      </div>
      <ProgressBar value={index + 1} max={questions.length} label="Posisi soal" />
      <p className="mt-2 text-sm font-bold text-ink-soft" aria-live="polite">Soal {index + 1} dari {questions.length} · {CATEGORIES.find((c) => c.id === q.cat)!.name}</p>

      <div key={index} className="card-in mt-4 rounded-3xl border border-line bg-paper p-5 shadow-soft sm:p-7">
        <QuestionBody q={q} picked={picked} reveal={mode.feedback && picked !== null} onPick={choose} />
        {mode.feedback && picked !== null && <div className="mt-4"><Callout title={picked === q.answer ? "Tepat" : "Belum tepat"} tone={picked === q.answer ? "info" : "care"}>{q.why}</Callout></div>}
      </div>

      {confirm && (
        <div className="mt-4" role="alert">
          <Callout tone="care" title={confirm === "exit" ? "Keluar dari tes?" : `${empty} soal belum dijawab`}>
            <p>{confirm === "exit" ? "Jawabanmu tidak disimpan." : "Soal kosong dihitung salah."}</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <Button onClick={confirm === "exit" ? onExit : finish}>{confirm === "exit" ? "Ya, keluar" : "Tetap selesaikan"}</Button>
              <Button variant="secondary" onClick={() => setConfirm(null)}>Lanjut mengerjakan</Button>
            </div>
          </Callout>
        </div>
      )}

      <div className="mt-5 flex justify-between gap-3">
        <Button variant="secondary" disabled={index === 0} onClick={() => go(index - 1)}>Sebelumnya</Button>
        {last ? <Button onClick={() => (empty ? setConfirm("finish") : finish())}>Lihat hasil</Button> : <Button onClick={() => go(index + 1)}>Berikutnya</Button>}
      </div>

      {!mode.feedback && (
        <nav aria-label="Nomor soal" className="mt-6">
          <div className="flex flex-wrap gap-1.5">
            {questions.map((_, n) => (
              <button key={n} type="button" onClick={() => go(n)} aria-current={n === index ? "step" : undefined} aria-label={`Soal ${n + 1}, ${answers[n] === null ? "belum dijawab" : "sudah dijawab"}`}
                className={`size-9 rounded-lg border-2 text-sm font-bold ${n === index ? "border-moss-800" : "border-line"} ${answers[n] === null ? "bg-paper" : "bg-moss-200"}`}>
                {n + 1}
              </button>
            ))}
          </div>
          <Button variant="quiet" className="mt-3" onClick={() => (empty ? setConfirm("finish") : finish())}>Selesaikan sekarang</Button>
        </nav>
      )}
    </section>
  );
}

function Result({ mode, questions, answers, seconds, onRetry, onExit }: { mode: Mode; questions: Question[]; answers: Answers; seconds: number; onRetry: () => void; onExit: () => void }) {
  const [onlyWrong, setOnlyWrong] = useState(false);
  const correct = questions.filter((q, i) => answers[i] === q.answer).length;
  const iq = iqEstimate(correct, questions.length);
  const perCat = CATEGORIES.map((c) => {
    const idx = questions.flatMap((q, i) => (q.cat === c.id ? [i] : []));
    return { ...c, total: idx.length, right: idx.filter((i) => answers[i] === questions[i].answer).length };
  }).filter((c) => c.total);

  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <div className="card-in rounded-[2rem] border border-line bg-paper p-7 text-center shadow-lift">
        <p className="text-sm font-bold uppercase tracking-widest text-moss-700">{mode.name} selesai</p>
        <h1 className="mt-2 font-display text-7xl font-bold text-moss-700">{mode.iq ? iq.score : `${correct}/${questions.length}`}</h1>
        {mode.iq && <p className="text-xl font-bold">Perkiraan skor · {iq.band}</p>}
        <p className="mt-2 text-ink-soft">{correct} benar dari {questions.length} · waktu {clock(seconds)}</p>
      </div>
      {mode.iq && <Callout title="Ini latihan, bukan tes IQ resmi">Angkanya hanya perkiraan dari persentase jawaban benar dan tidak dibandingkan dengan norma usia. Untuk hasil IQ yang sah, ikuti tes bersama psikolog.</Callout>}
      <div className="space-y-4 rounded-3xl border border-line bg-paper p-5">
        <h2 className="text-2xl">Per kemampuan</h2>
        {perCat.map((c) => (
          <div key={c.id}>
            <p className="mb-1 flex justify-between gap-3 text-sm font-bold"><span>{c.name}</span><span>{c.right}/{c.total}</span></p>
            <ProgressBar value={c.right} max={c.total} label={c.name} />
          </div>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Button onClick={onRetry}>Soal baru</Button>
        <Button variant="secondary" onClick={onExit}>Pilih tes lain</Button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl">Pembahasan</h2>
        <Button variant="secondary" aria-pressed={onlyWrong} onClick={() => setOnlyWrong((v) => !v)}>{onlyWrong ? "Tampilkan semua" : "Hanya yang salah"}</Button>
      </div>
      <ol className="space-y-3">
        {questions.map((q, i) => (onlyWrong && answers[i] === q.answer ? null : (
          <li key={i}>
            <details className="rounded-2xl border border-line bg-paper p-4">
              <summary className="cursor-pointer font-bold">
                {answers[i] === q.answer ? "✓" : "✕"} Soal {i + 1} · {CATEGORIES.find((c) => c.id === q.cat)!.name}{answers[i] === null ? " · kosong" : ""}
              </summary>
              <div className="mt-4 space-y-3">
                <QuestionBody q={q} picked={answers[i]} reveal />
                <p className="text-ink-soft">{q.why}</p>
              </div>
            </details>
          </li>
        )))}
      </ol>
    </section>
  );
}

const newSeed = () => Math.floor(Math.random() * 2 ** 32);
type Session = { id: number; mode: Mode; questions: Question[]; result?: { answers: Answers; seconds: number } };

export function PsikotesView() {
  const [history, setHistory, ready] = useStored(PSIKOTES_KEY, parseHistory);
  const [session, setSession] = useState<Session | null>(null);
  const [kraepelin, setKraepelin] = useState<number | null>(null);

  const begin = (mode: Mode) => {
    const id = newSeed();
    setSession({ id, mode, questions: buildTest(mode, seeded(id)) });
    window.scrollTo(0, 0);
  };
  const exit = () => { setSession(null); window.scrollTo(0, 0); };

  if (kraepelin !== null) {
    return (
      <Kraepelin key={kraepelin} seed={kraepelin} onExit={() => setKraepelin(null)} onRetry={() => setKraepelin(newSeed())}
        onFinish={(correct, total, seconds) => setHistory((h) => [{ mode: "kraepelin", date: new Date().toISOString(), correct, total, seconds }, ...h].slice(0, 50))} />
    );
  }
  if (session?.result) {
    return <Result key={session.id} mode={session.mode} questions={session.questions} {...session.result} onRetry={() => begin(session.mode)} onExit={exit} />;
  }
  if (session) {
    return (
      <Runner key={session.id} mode={session.mode} questions={session.questions} onExit={exit}
        onFinish={(answers, seconds) => {
          const correct = session.questions.filter((q, i) => answers[i] === q.answer).length;
          setHistory((h) => [{ mode: session.mode.id, date: new Date().toISOString(), correct, total: session.questions.length, seconds }, ...h].slice(0, 50));
          setSession({ ...session, result: { answers, seconds } });
          window.scrollTo(0, 0);
        }} />
    );
  }

  const best = (id: string) => history.filter((h) => h.mode === id).reduce<number | null>((b, h) => Math.max(b ?? 0, Math.round((h.correct / h.total) * 100)), null);
  return (
    <div className="space-y-10">
      <PageTitle eyebrow="Asah kemampuan" title="Psikotes & Tes IQ">
        Soal angka, kata, logika, dan gambar dengan pembahasan. Sebagian besar soal dibuat baru setiap kali kamu mulai, ditambah bank {BANK_SIZE} soal verbal.
      </PageTitle>

      <section>
        <h2 className="mb-4 text-2xl">Tes berwaktu</h2>
        <div className="stagger grid gap-4 md:grid-cols-3">
          {MODES.map((m) => (
            <article key={m.id} className="lift flex flex-col rounded-3xl border border-line bg-paper p-5 shadow-soft">
              <h3 className="text-xl">{m.name}</h3>
              <p className="mt-1 flex-1 text-ink-soft">{m.desc}</p>
              <p className="my-3 text-sm font-bold">{m.plan.reduce((n, [, c]) => n + c, 0)} soal · {m.minutes} menit{best(m.id) !== null && ` · terbaik ${best(m.id)}%`}</p>
              <Button disabled={!ready} onClick={() => begin(m)}>Mulai {m.name}</Button>
            </article>
          ))}
        </div>
      </section>

      <section className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-sun-300 bg-sun-100 p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl">Tes Kraepelin / Pauli</h2>
          <p className="mt-1 text-ink-soft">Jumlahkan angka secepat dan seteliti mungkin. {KRAEPELIN.rounds} lajur, {KRAEPELIN.secPerRound} detik per lajur.{best("kraepelin") !== null && ` Akurasi terbaik ${best("kraepelin")}%.`}</p>
        </div>
        <Button disabled={!ready} onClick={() => { setKraepelin(newSeed()); window.scrollTo(0, 0); }}>Mulai Kraepelin</Button>
      </section>

      <section>
        <h2 className="mb-1 text-2xl">Latihan per jenis soal</h2>
        <p className="mb-4 text-ink-soft">Jawaban dan pembahasan langsung muncul.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {CATEGORIES.map((c) => (
            <button key={c.id} type="button" disabled={!ready} onClick={() => begin(practiceMode(c.id))} className="lift flex min-w-0 items-center gap-4 rounded-2xl border border-line bg-paper p-4 text-left">
              <span aria-hidden="true" className={`grid size-14 shrink-0 place-items-center rounded-2xl font-display text-xl font-bold ${GROUP_TONE[c.group]}`}>{c.icon}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{c.name}</span>
                <span className="block text-sm text-ink-soft">{c.desc}{best(c.id) !== null && ` Terbaik ${best(c.id)}%.`}</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      {history.length > 0 && (
        <section className="rounded-3xl border border-line bg-paper p-5">
          <h2 className="text-2xl">Riwayat</h2>
          <ul className="mt-3 space-y-2">
            {history.slice(0, 8).map((h) => (
              <li key={h.date} className="flex justify-between gap-3 border-b border-line pb-2 text-sm last:border-0">
                <span>{MODES.find((m) => m.id === h.mode)?.name ?? CATEGORIES.find((c) => c.id === h.mode)?.name ?? (h.mode === "kraepelin" ? "Kraepelin" : h.mode)} · {new Date(h.date).toLocaleDateString("id-ID")}</span>
                <span className="font-bold">{h.correct}/{h.total}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
