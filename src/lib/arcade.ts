import { z } from "zod";

/** XP is earned only when a run creates a new personal best. */
export function arcadeXpForRun(score: number, previousBest: number | undefined, enabled: boolean): number {
  if (!enabled || !Number.isFinite(score) || score < 0) return 0;
  if (previousBest !== undefined && score <= previousBest) return 0;
  return Math.max(5, Math.min(60, Math.round(score / 8) + 5));
}

export const arcadeProgressSchema = z.object({
  xp: z.number().finite().min(0),
  runs: z.array(z.object({
    id: z.string().max(120), game: z.string().max(40), score: z.number().finite().min(0),
    xp: z.number().finite().min(0), date: z.string().max(20), detail: z.string().max(240),
  })).max(100),
  archive: z.array(z.object({
    id: z.string().max(120), game: z.string().max(40), score: z.number().finite().min(0),
    xp: z.number().finite().min(0), date: z.string().max(20), detail: z.string().max(240),
  })).max(100).default([]),
  best: z.record(z.string().max(40), z.number().finite().min(0)),
});

export const ARCADE_KEY = "bloom-arcade-v2";
export type GameId = "focus" | "reaction" | "logic";
export type RecordRun = { id: string; game: GameId; score: number; xp: number; date: string; detail: string };
type LegacyRun = { id: string; game: string; score: number; xp: number; date: string; detail: string };
export type ArcadeProgress = { xp: number; runs: RecordRun[]; archive: LegacyRun[]; best: Partial<Record<GameId, number>> };
const EMPTY: ArcadeProgress = { xp: 0, runs: [], archive: [], best: {} };
export function parseArcadeProgress(raw: string): ArcadeProgress {
  const validRun = (r: unknown): r is LegacyRun => !!r && typeof r === "object" && typeof (r as LegacyRun).id === "string" && typeof (r as LegacyRun).game === "string" && typeof (r as LegacyRun).score === "number" && Number.isFinite((r as LegacyRun).score) && typeof (r as LegacyRun).xp === "number" && Number.isFinite((r as LegacyRun).xp) && typeof (r as LegacyRun).date === "string" && typeof (r as LegacyRun).detail === "string";
  try {
    if (raw) {
      const value: unknown = JSON.parse(raw);
      if (value && typeof value === "object") {
        const p = value as Partial<ArcadeProgress>;
        if (typeof p.xp === "number" && Number.isFinite(p.xp) && Array.isArray(p.runs) && p.best && typeof p.best === "object") {
          const best = Object.fromEntries(Object.entries(p.best).filter(([key, v]) => ["focus", "reaction", "logic"].includes(key) && typeof v === "number" && Number.isFinite(v) && v >= 0)) as ArcadeProgress["best"];
          const runs = p.runs.filter(validRun).filter((r): r is RecordRun => ["focus", "reaction", "logic"].includes(r.game));
          const archive = Array.isArray(p.archive) ? p.archive.filter(validRun) : [];
          return { xp: Math.max(0, p.xp), runs: runs.slice(0, 100), archive: archive.slice(0, 100), best };
        }
      }
    }
    // Data rusak: simpan salinan pemulihan sebelum mungkin tertimpa.
    if (raw) localStorage.setItem(`${ARCADE_KEY}:recovery`, raw);
    // Migrate the previous Permainan v1 snapshot without discarding old games/history.
    const oldRaw = localStorage.getItem("bloom-arcade-v1");
    if (oldRaw) {
      const old = JSON.parse(oldRaw) as { xp?: unknown; runs?: unknown; best?: unknown };
      const oldRuns = Array.isArray(old.runs) ? old.runs.filter(validRun) : [];
      const runs = oldRuns.filter((r): r is RecordRun => ["focus", "reaction", "logic"].includes(r.game));
      const archive = oldRuns.filter((r) => !["focus", "reaction", "logic"].includes(r.game));
      const oldBest = old.best && typeof old.best === "object" ? old.best as Record<string, unknown> : {};
      const best = Object.fromEntries(Object.entries(oldBest).filter(([key, v]) => ["focus", "reaction", "logic"].includes(key) && typeof v === "number" && Number.isFinite(v))) as ArcadeProgress["best"];
      return { xp: typeof old.xp === "number" && Number.isFinite(old.xp) ? Math.max(0, old.xp) : 0, runs: runs.slice(0, 100), archive: archive.slice(0, 100), best };
    }
  } catch { /* corrupted/blocked storage: safe empty session; original key is left untouched */ }
  return EMPTY;
}

/** Tambah satu hasil main tanpa membuang arsip permainan lama. */
export function addArcadeRun(p: ArcadeProgress, run: RecordRun): ArcadeProgress {
  return { ...p, xp: p.xp + run.xp, runs: [run, ...p.runs].slice(0, 100), best: { ...p.best, [run.game]: Math.max(p.best[run.game] ?? 0, run.score) } };
}
