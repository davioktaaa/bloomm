import { useSyncExternalStore } from "react";
import {
  stateSchema,
  type BloomState,
  type Entry,
  type FocusArea,
  type ToolSlug,
} from "./schema";
import { nowIso, uid } from "./util";

const KEY = "bloom:v1";

export function emptyState(): BloomState {
  return {
    v: 1,
    updatedAt: nowIso(),
    profile: { onboarded: false, focusArea: null, followUp: null },
    settings: { animations: true, gamification: true, cloudSync: false, cloudJournal: false },
    completions: [],
    skips: [],
    entries: [],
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
    }
  } catch {
    // penyimpanan tidak tersedia atau data rusak: mulai bersih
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
  } catch {
    // mode privat atau penyimpanan penuh: data tetap di memori selama tab terbuka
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

export function update(fn: (s: BloomState) => BloomState) {
  commit(fn(current().state), true);
}

/** Ganti seluruh state tanpa mengubah updatedAt (dipakai sinkron cloud). */
export function replaceState(next: BloomState) {
  commit(next, false);
}

export function addEntry(type: ToolSlug, data: Entry["data"]) {
  update((s) => ({ ...s, entries: [...s.entries, { id: uid(), type, at: nowIso(), data }] }));
}

export function removeEntry(id: string) {
  update((s) => ({ ...s, entries: s.entries.filter((e) => e.id !== id) }));
}

export function completeQuest(id: string, rating: number | null) {
  update((s) => ({ ...s, completions: [...s.completions, { id, at: nowIso(), rating }] }));
}

export function skipQuest(id: string) {
  update((s) => ({ ...s, skips: [...s.skips, { id, at: nowIso() }] }));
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
export function wipeLocal() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // diabaikan
  }
  snap = { ready: true, state: emptyState() };
  emit();
}

export function exportJson(): string {
  return JSON.stringify(current().state, null, 2);
}

export function importJson(text: string): { ok: true } | { ok: false; error: string } {
  try {
    const parsed = stateSchema.safeParse(JSON.parse(text));
    if (!parsed.success) return { ok: false, error: "Format berkas tidak dikenali." };
    commit(parsed.data, true);
    return { ok: true };
  } catch {
    return { ok: false, error: "Berkas bukan JSON yang valid." };
  }
}
