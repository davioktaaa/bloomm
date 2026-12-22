import type { BloomState, Entry, ToolSlug } from "./schema";

const DAY = 86_400_000;

export const within = (iso: string, now: Date, days: number) => {
  const timestamp = Date.parse(iso);
  const elapsed = now.getTime() - timestamp;
  return Number.isFinite(timestamp) && Number.isFinite(days) && days >= 0 && elapsed >= 0 && elapsed < days * DAY;
};

export function entriesOf(state: BloomState, type: ToolSlug, now?: Date, days?: number): Entry[] {
  return state.entries.filter((e) => e.type === type && (!now || days === undefined || within(e.at, now, days)));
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
    case "sleep-diary": {
      const m = sleepDurationMin(d.bed, d.wake);
      return [m ? `${Math.floor(m / 60)} j ${m % 60} m` : "", typeof d.quality === "number" ? `kualitas ${d.quality}/5` : ""].filter(Boolean).join(" · ");
    }
    default:
      return genericLine(d);
  }
}

/** "23:30" -> menit sejak tengah malam, atau null bila tidak valid. */
export function parseHM(v: unknown): number | null {
  if (typeof v !== "string") return null;
  const m = /^(\d{1,2}):(\d{2})$/.exec(v);
  if (!m) return null;
  const h = Number(m[1]);
  const mi = Number(m[2]);
  return h < 24 && mi < 60 ? h * 60 + mi : null;
}

/** Durasi tidur dalam menit; melewati tengah malam ditangani. Sama persis = tidak valid. */
export function sleepDurationMin(bed: unknown, wake: unknown): number | null {
  const b = parseHM(bed);
  const w = parseHM(wake);
  if (b === null || w === null || b === w) return null;
  return w > b ? w - b : w + 1440 - b;
}

export function sleepStats(entries: Entry[]) {
  const diary = entries.filter((e) => e.type === "sleep-diary");
  const durs = diary.map((e) => sleepDurationMin(e.data.bed, e.data.wake)).filter((x): x is number => x !== null);
  const quals = diary.map((e) => e.data.quality).filter((x): x is number => typeof x === "number");
  const beds = diary.map((e) => parseHM(e.data.bed)).filter((x): x is number => x !== null).map((m) => (m < 720 ? m + 1440 : m));
  const avg = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
  const spread = beds.length > 1 ? Math.max(...beds) - Math.min(...beds) : null;
  return { nights: diary.length, avgMin: avg(durs), avgQuality: avg(quals), bedSpreadMin: spread };
}

/** Ringkasan umum untuk alat baru: ambil nilai teks/daftar pertama yang terisi. */
function genericLine(d: Entry["data"]): string {
  if (d.skipped === true) return "dilewati";
  if (typeof d.score === "number") return `skor ${d.score}`;
  if (typeof d.stars === "number") return `${d.stars} bintang`;
  if (typeof d.pairs === "number") return `${d.pairs} pasangan, ${d.moves} langkah`;
  for (const v of Object.values(d)) {
    if (typeof v === "string" && v.trim()) return v.length > 90 ? `${v.slice(0, 90)}…` : v;
    if (Array.isArray(v) && v.length) return v.join(", ");
  }
  return "";
}
