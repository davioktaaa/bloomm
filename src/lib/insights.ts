import type { BloomState, Entry, ToolSlug } from "./schema";

const DAY = 86_400_000;

export const within = (iso: string, now: Date, days: number) => now.getTime() - new Date(iso).getTime() < days * DAY;

export function entriesOf(state: BloomState, type: ToolSlug, now?: Date, days?: number): Entry[] {
  return state.entries.filter((e) => e.type === type && (!now || !days || within(e.at, now, days)));
}

export function latestEntry(state: BloomState, type: ToolSlug): Entry | undefined {
  let best: Entry | undefined;
  for (const e of state.entries) if (e.type === type && (!best || e.at > best.at)) best = e;
  return best;
}

export function triggerCounts(entries: Entry[]): [string, number][] {
  const map = new Map<string, number>();
  for (const e of entries) {
    const list = e.data.triggers;
    if (Array.isArray(list)) for (const t of list) map.set(t, (map.get(t) ?? 0) + 1);
  }
  return [...map.entries()].sort((a, b) => b[1] - a[1]);
}

export function focusStats(entries: Entry[]) {
  const sessions = entries.filter((e) => e.type === "focus-timer");
  const minutes = sessions.reduce((s, e) => s + (typeof e.data.actualMin === "number" ? e.data.actualMin : 0), 0);
  const ratings = sessions.map((e) => e.data.rating).filter((r): r is number => typeof r === "number");
  const avg = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : null;
  return { sessions: sessions.length, minutes: Math.round(minutes), avgRating: avg };
}

const str = (v: unknown) => (typeof v === "string" ? v : "");
const list = (v: unknown) => (Array.isArray(v) ? v.join(", ") : "");

/** Ringkasan satu baris untuk timeline Journey. */
export function describeEntry(e: Entry): string {
  const d = e.data;
  switch (e.type) {
    case "habit-checkin":
      return [str(d.hours), typeof d.control === "number" ? `terkendali ${d.control}/5` : ""].filter(Boolean).join(" · ");
    case "trigger-journal":
      return list(d.triggers) || str(d.after);
    case "urge-pause":
      return [typeof d.seconds === "number" ? `${d.seconds} detik` : "", str(d.choice)].filter(Boolean).join(" · ");
    case "boundaries":
      return list(d.picks);
    case "weekly-reflection":
      return str(d.next) ? `Mau dicoba: ${str(d.next)}` : str(d.good);
    case "focus-check":
      return list(d.obstacles) || (typeof d.energy === "number" ? `energi ${d.energy}/5` : "");
    case "task-breakdown":
      return str(d.first) ? `${str(d.task)}: mulai dengan ${str(d.first)}` : str(d.task);
    case "focus-timer":
      return [typeof d.actualMin === "number" ? `${d.actualMin} menit` : "", typeof d.rating === "number" ? `fokus ${d.rating}/5` : ""].filter(Boolean).join(" · ");
    case "intention":
      return `Jika ${str(d.if)}, maka ${str(d.then)}`;
    case "distraction-journal":
      return list(d.kinds) || str(d.note);
    case "focus-review":
      return str(d.change) || str(d.helped);
    case "activity-deck":
      return str(d.picked) ? `Dipilih: ${str(d.picked)}` : "";
    case "env-builder":
      return str(d.annoying) ? `Paling mengganggu: ${str(d.annoying)}` : list(d.picks);
  }
}

// ---- Pola fokus (Focus Pattern Insights) ----

export const DAY_PARTS = ["Pagi", "Siang", "Sore", "Malam"] as const;
export type DayPart = (typeof DAY_PARTS)[number];

export function dayPartOf(iso: string): DayPart {
  const h = new Date(iso).getHours();
  if (h >= 5 && h < 11) return "Pagi";
  if (h >= 11 && h < 15) return "Siang";
  if (h >= 15 && h < 19) return "Sore";
  return "Malam";
}

export interface FocusPatterns {
  sessions: number;
  parts: { part: DayPart; sessions: number; avgRating: number | null }[];
  distractions: [string, number][];
}

/**
 * Ringkasan pola dari sesi fokus dan jurnal gangguan. Hanya muncul bila ada
 * cukup data (minimal 3 sesi). Ini cermin catatan, bukan penjelasan sebab-akibat.
 */
export function focusPatterns(state: BloomState, now: Date, days = 30): FocusPatterns | null {
  const sessions = entriesOf(state, "focus-timer", now, days);
  if (sessions.length < 3) return null;
  const parts = DAY_PARTS.map((part) => {
    const inPart = sessions.filter((e) => dayPartOf(e.at) === part);
    const ratings = inPart.map((e) => e.data.rating).filter((r): r is number => typeof r === "number");
    return {
      part,
      sessions: inPart.length,
      avgRating: ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : null,
    };
  }).filter((p) => p.sessions > 0);
  const counts = new Map<string, number>();
  for (const e of entriesOf(state, "distraction-journal", now, days)) {
    const kinds = e.data.kinds;
    if (Array.isArray(kinds)) for (const k of kinds) counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  const distractions = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
  return { sessions: sessions.length, parts, distractions };
}
