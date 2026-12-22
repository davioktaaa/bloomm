import type { Card } from "./schema";

const DAY = 86_400_000;

/** Jeda (hari) tiap kotak Leitner. Kotak 1 = ulang segera. */
export const INTERVALS = [0, 1, 3, 7, 14] as const;

export function dueCards(cards: Card[], now: Date): Card[] {
  return cards.filter((c) => new Date(c.due).getTime() <= now.getTime()).sort((a, b) => a.due.localeCompare(b.due));
}

/** Salah: kembali ke kotak 1 dan jatuh tempo sekarang. Benar: naik satu kotak (maks 5). */
export function gradeCard(c: Card, correct: boolean, now: Date): Card {
  if (!correct) return { ...c, box: 1, misses: c.misses + 1, due: now.toISOString() };
  const box = Math.min(5, c.box + 1);
  return { ...c, box, due: new Date(now.getTime() + INTERVALS[box - 1] * DAY).toISOString() };
}

export function weakest(cards: Card[], n = 5): Card[] {
  return cards
    .filter((c) => c.misses > 0)
    .sort((a, b) => b.misses - a.misses)
    .slice(0, n);
}

export function boxCounts(cards: Card[]): number[] {
  const out = [0, 0, 0, 0, 0];
  for (const c of cards) out[c.box - 1]++;
  return out;
}
