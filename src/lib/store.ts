import { AI_LESSON_KEY, LESSON_KEY, parseAiLessons, parseProgress } from "./lessons";
import { useSyncExternalStore } from "react";
import {
  stateSchema,
  type BloomState,
  type Entry,
  type FocusArea,
  type ToolSlug,
} from "./schema";
import { gradeCard } from "./learning";
import { PSIKOTES_KEY, parseHistory } from "./psikotes";
import { arcadeProgressSchema } from "./arcade";
import { nowIso, uid, sameLocalDay } from "./util";

const KEY = "bloom:v1";
/** Akun terakhir yang menyinkronkan data perangkat ini. */
export const SYNC_OWNER_KEY = "bloom:sync-owner";
const WONDER_KEY = "bloom-wonder-progress-v1";

function isWonderBackup(value: unknown): value is { discovered: string[]; points: number; quizDone: number; mysteryDone: number; quizAwarded: boolean; mysteryAwarded: number[]; ecosystemAwarded: boolean } {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return Array.isArray(v.discovered) && v.discovered.length <= 500 && v.discovered.every((id) => typeof id === "string" && id.length <= 80)
    && typeof v.points === "number" && Number.isFinite(v.points) && v.points >= 0
    && typeof v.quizDone === "number" && Number.isFinite(v.quizDone) && v.quizDone >= 0
    && typeof v.mysteryDone === "number" && Number.isFinite(v.mysteryDone) && v.mysteryDone >= 0
    && typeof v.quizAwarded === "boolean" && Array.isArray(v.mysteryAwarded)
    && v.mysteryAwarded.every((n) => Number.isInteger(n) && Number(n) >= 0 && Number(n) < 500)
    && typeof v.ecosystemAwarded === "boolean";
}

export function emptyState(): BloomState {
  return {
    v: 1,
    updatedAt: nowIso(),
    profile: { onboarded: false, focusArea: null, followUp: null },
    settings: { animations: true, gamification: true, cloudSync: false, cloudJournal: false },
    completions: [],
    skips: [],
    questProgress: [],
    entries: [],
    cards: [],
  };
}

interface Snap {
  ready: boolean;
  state: BloomState;
}

const SERVER_SNAP: Snap = { ready: false, state: emptyState() };
let snap: Snap | null = null;
const listeners = new Set<() => void>();

function load(): BloomState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = stateSchema.safeParse(JSON.parse(raw));
      if (parsed.success) return parsed.data;
      // Preserve invalid payload for manual recovery instead of silently discarding it.
      try { localStorage.setItem(`${KEY}:recovery`, raw); } catch { /* storage may be full */ }
      window.dispatchEvent(new CustomEvent("bloom-storage-status", { detail: { status: "error", message: "Data lokal tidak lolos validasi. Salinan pemulihan disimpan bila ruang tersedia." } }));
    }
  } catch {
    window.dispatchEvent(new CustomEvent("bloom-storage-status", { detail: { status: "error", message: "Penyimpanan lokal tidak dapat dibaca." } }));
  }
  return emptyState();
}

const current = (): Snap => (snap ??= { ready: true, state: load() });
const emit = () => listeners.forEach((l) => l());

function commit(next: BloomState, touch: boolean) {
  const state = touch ? { ...next, updatedAt: nowIso() } : next;
  snap = { ready: true, state };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("bloom-storage-status", { detail: { status: "ok", message: "Data tersimpan di perangkat." } }));
  } catch {
    // Data tetap di memori selama tab terbuka; beri tahu pengguna bahwa persistensi gagal.
    if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("bloom-storage-status", { detail: { status: "error", message: "Browser tidak dapat menyimpan perubahan. Ekspor data sebelum menutup halaman." } }));
  }
  emit();
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      snap = null;
      emit();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useBloom(): Snap {
  return useSyncExternalStore(subscribe, current, () => SERVER_SNAP);
}

/** Ambil state saat ini di luar React (mis. untuk ekspor). */
export const getState = () => current().state;

function update(fn: (s: BloomState) => BloomState) {
  commit(fn(current().state), true);
}

/** Ganti seluruh state tanpa mengubah updatedAt (dipakai sinkron cloud). */
export function replaceState(next: BloomState) {
  commit(next, false);
}

export function addEntry(type: ToolSlug, data: Entry["data"]) {
  update((s) => ({ ...s, entries: [...s.entries, { id: uid(), type, at: nowIso(), data }].slice(-5000) }));
}

export function removeEntry(id: string) {
  update((s) => ({ ...s, entries: s.entries.filter((e) => e.id !== id) }));
}

export function addCard(front: string, back: string) {
  // Batas sama dengan schema; melewatinya membuat seluruh data gagal dimuat.
  update((s) => (s.cards.length >= 2000 ? s : {
    ...s,
    cards: [...s.cards, { id: uid(), front, back, box: 1, due: nowIso(), misses: 0, createdAt: nowIso() }],
  }));
}

export function reviewCard(id: string, correct: boolean) {
  update((s) => ({ ...s, cards: s.cards.map((c) => (c.id === id ? gradeCard(c, correct, new Date()) : c)) }));
}

export function removeCard(id: string) {
  update((s) => ({ ...s, cards: s.cards.filter((c) => c.id !== id) }));
}

export function completeQuest(id: string, rating: number | null): boolean {
  const now = new Date();
  let firstReward = false;
  update((s) => {
    // Idempotent within a local day; cadence-based quests may be repeated later,
    // but only the first-ever completion can earn XP.
    if (s.completions.some((completion) => completion.id === id && sameLocalDay(new Date(completion.at), now))) return s;
    firstReward = !s.completions.some((completion) => completion.id === id) && s.settings.gamification;
    return { ...s, completions: [...s.completions, { id, at: now.toISOString(), rating, rewarded: firstReward }].slice(-5000), questProgress: s.questProgress.filter((progress) => progress.id !== id) };
  });
  return firstReward;
}

export function skipQuest(id: string) {
  update((s) => ({ ...s, skips: [...s.skips, { id, at: nowIso() }].slice(-5000) }));
}

export function updateQuestChecklist(id: string, checked: boolean[]) {
  update((s) => ({
    ...s,
    questProgress: [...s.questProgress.filter((progress) => progress.id !== id), { id, checked: checked.slice(0, 30), updatedAt: nowIso() }].slice(-200),
  }));
}

export function finishOnboarding(area: FocusArea | null, followUp: string | null) {
  update((s) => ({ ...s, profile: { onboarded: true, focusArea: area, followUp } }));
}

export function setSetting<K extends keyof BloomState["settings"]>(key: K, value: BloomState["settings"][K]) {
  update((s) => ({ ...s, settings: { ...s.settings, [key]: value } }));
}

export function setFocusArea(area: FocusArea | null) {
  update((s) => ({ ...s, profile: { ...s.profile, focusArea: area } }));
}

/** Hapus semua data lokal dan mulai dari awal. */
export function wipeLocal(): boolean {
  const keys = [KEY, `${KEY}:recovery`, "bloom-arcade-v1", "bloom-arcade-v2", "bloom-arcade-v2:recovery", PSIKOTES_KEY, WONDER_KEY, LESSON_KEY, AI_LESSON_KEY, SYNC_OWNER_KEY];
  const backup = new Map<string, string | null>();
  try {
    for (const key of keys) backup.set(key, localStorage.getItem(key));
    for (const key of keys) localStorage.removeItem(key);
    snap = { ready: true, state: emptyState() };
    emit();
    return true;
  } catch {
    // Best-effort rollback so a partial clear does not silently lose user data.
    for (const [key, value] of backup) {
      try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value); } catch { /* browser storage may remain unavailable */ }
    }
    return false;
  }
}

export function exportJson(): string {
  let arcade: unknown = null;
  let arcadeV1: string | null = null;
  let wonder: unknown = null;
  let lessons: unknown = null;
  let aiLessons: unknown = null;
  let psikotes: unknown = null;
  try {
    const raw = localStorage.getItem("bloom-arcade-v2");
    if (raw) {
      const parsed = arcadeProgressSchema.safeParse(JSON.parse(raw));
      if (parsed.success) arcade = parsed.data;
    } else {
      arcadeV1 = localStorage.getItem("bloom-arcade-v1");
    }
    const lessonRaw = localStorage.getItem(LESSON_KEY);
    if (lessonRaw) lessons = parseProgress(lessonRaw);
    const aiRaw = localStorage.getItem(AI_LESSON_KEY);
    if (aiRaw) aiLessons = parseAiLessons(aiRaw);
    const psikotesRaw = localStorage.getItem(PSIKOTES_KEY);
    if (psikotesRaw) psikotes = parseHistory(psikotesRaw);
    const wonderRaw = localStorage.getItem(WONDER_KEY);
    if (wonderRaw) { const parsedWonder: unknown = JSON.parse(wonderRaw); if (isWonderBackup(parsedWonder)) wonder = parsedWonder; }
  } catch { /* backup utama tetap tersedia meski salah satu penyimpanan tambahan tidak bisa dibaca */ }
  return JSON.stringify({ format: "bloom-backup", version: 3, state: current().state, arcade, arcadeV1, wonder, lessons, aiLessons, psikotes }, null, 2);
}

export function importJson(text: string): { ok: true } | { ok: false; error: string } {
  try {
    const raw: unknown = JSON.parse(text);
    const isBackup = !!raw && typeof raw === "object" && (raw as { format?: unknown }).format === "bloom-backup";
    const payload = isBackup ? (raw as { state?: unknown; arcade?: unknown; arcadeV1?: unknown; wonder?: unknown; lessons?: unknown; aiLessons?: unknown; psikotes?: unknown }) : null;
    const parsed = stateSchema.safeParse(isBackup ? payload?.state : raw);
    if (!parsed.success) return { ok: false, error: "Format berkas tidak dikenali." };

    let arcadeJson: string | null = null;
    let legacyArcade: string | null = null;
    let wonderJson: string | null = null;
    if (isBackup) {
      if (payload?.wonder !== null && payload?.wonder !== undefined) {
        if (!isWonderBackup(payload.wonder)) return { ok: false, error: "Data Jelajah pada berkas cadangan tidak valid." };
        wonderJson = JSON.stringify(payload.wonder);
      }
      if (payload?.arcade !== null && payload?.arcade !== undefined) {
        const arcade = arcadeProgressSchema.safeParse(payload.arcade);
        if (!arcade.success) return { ok: false, error: "Data Arcade pada berkas backup tidak valid." };
        arcadeJson = JSON.stringify(arcade.data);
      }
      if (typeof payload?.arcadeV1 === "string") {
        const old = JSON.parse(payload.arcadeV1) as { xp?: unknown; runs?: unknown; best?: unknown };
        if (typeof old.xp !== "number" || !Array.isArray(old.runs) || !old.best || typeof old.best !== "object") {
          return { ok: false, error: "Backup Arcade versi lama tidak valid." };
        }
        legacyArcade = payload.arcadeV1;
      }
    }

    if (isBackup) {
      const previousV2 = localStorage.getItem("bloom-arcade-v2");
      const previousV1 = localStorage.getItem("bloom-arcade-v1");
      const previousWonder = localStorage.getItem(WONDER_KEY);
      const previousLessons = localStorage.getItem(LESSON_KEY);
      const previousAi = localStorage.getItem(AI_LESSON_KEY);
      const previousPsikotes = localStorage.getItem(PSIKOTES_KEY);
      try {
        if (arcadeJson !== null) localStorage.setItem("bloom-arcade-v2", arcadeJson);
        else localStorage.removeItem("bloom-arcade-v2");
        if (legacyArcade !== null) localStorage.setItem("bloom-arcade-v1", legacyArcade);
        else localStorage.removeItem("bloom-arcade-v1");
        if (wonderJson !== null) localStorage.setItem(WONDER_KEY, wonderJson);
        else localStorage.removeItem(WONDER_KEY);
        // Backup lama tanpa data pelajaran: biarkan progres yang ada.
        if (payload?.lessons) localStorage.setItem(LESSON_KEY, JSON.stringify(parseProgress(payload.lessons)));
        if (payload?.aiLessons) localStorage.setItem(AI_LESSON_KEY, JSON.stringify(parseAiLessons(payload.aiLessons)));
        if (payload?.psikotes) localStorage.setItem(PSIKOTES_KEY, JSON.stringify(parseHistory(JSON.stringify(payload.psikotes))));
      } catch {
        try {
          if (previousV2 === null) localStorage.removeItem("bloom-arcade-v2"); else localStorage.setItem("bloom-arcade-v2", previousV2);
          if (previousV1 === null) localStorage.removeItem("bloom-arcade-v1"); else localStorage.setItem("bloom-arcade-v1", previousV1);
          if (previousWonder === null) localStorage.removeItem(WONDER_KEY); else localStorage.setItem(WONDER_KEY, previousWonder);
          if (previousLessons === null) localStorage.removeItem(LESSON_KEY); else localStorage.setItem(LESSON_KEY, previousLessons);
          if (previousAi === null) localStorage.removeItem(AI_LESSON_KEY); else localStorage.setItem(AI_LESSON_KEY, previousAi);
          if (previousPsikotes === null) localStorage.removeItem(PSIKOTES_KEY); else localStorage.setItem(PSIKOTES_KEY, previousPsikotes);
        } catch { /* keep best-effort rollback */ }
        return { ok: false, error: "Penyimpanan tambahan tidak tersedia; data lama dipertahankan sebisa mungkin." };
      }
    }
    // Berkas impor tidak boleh menyalakan sinkron cloud tanpa persetujuan di perangkat ini.
    const { cloudSync, cloudJournal } = current().state.settings;
    commit({ ...parsed.data, settings: { ...parsed.data.settings, cloudSync, cloudJournal } }, true);
    return { ok: true };
  } catch {
    return { ok: false, error: "Berkas bukan JSON yang valid atau penyimpanan tidak tersedia." };
  }
}
