import { describe, expect, it, vi } from "vitest";
import { CATEGORIES, MODES, PSIKOTES_KEY, buildCategory, buildTest, iqEstimate, mirror, parseHistory, practiceMode, rotate, seeded, type Figure } from "./psikotes";

const key = (c: { text?: string; figure?: Figure }) => c.text ?? JSON.stringify(c.figure);

describe("psikotes", () => {
  it("setiap soal punya 4 pilihan berbeda dan satu jawaban", () => {
    for (let seed = 1; seed <= 400; seed++) {
      for (const c of CATEGORIES) {
        for (const q of buildCategory(c.id, 8, seeded(seed))) {
          expect(new Set(q.choices.map(key)).size, `${c.id} seed ${seed}: ${q.stem}`).toBe(4);
          expect(q.choices[q.answer]).toBeDefined();
          expect(q.why).not.toMatch(/NaN|undefined/);
        }
      }
    }
  });

  it("jumlah soal sesuai rencana untuk semua mode", () => {
    for (const mode of [...MODES, ...CATEGORIES.map((c) => practiceMode(c.id))]) {
      for (let seed = 1; seed <= 50; seed++) {
        expect(buildTest(mode, seeded(seed)).length, mode.id).toBe(mode.plan.reduce((n, [, c]) => n + c, 0));
      }
    }
  });

  it("soal rotasi: hanya jawaban yang merupakan putaran acuan", () => {
    for (let seed = 1; seed <= 500; seed++) {
      const [q] = buildCategory("spasial", 1, seeded(seed));
      const base = (q.grid![0] as Extract<Figure, { kind: "cells" }>).cells;
      const turns = [0, 1, 2, 3].map((n) => JSON.stringify(rotate(base, n)));
      const mirrored = [0, 1, 2, 3].map((n) => JSON.stringify(rotate(mirror(base), n)));
      q.choices.forEach((c, i) => {
        const cells = JSON.stringify((c.figure as Extract<Figure, { kind: "cells" }>).cells);
        expect(turns.includes(cells)).toBe(i === q.answer);
        expect(mirrored.includes(cells)).toBe(i !== q.answer);
      });
    }
  });

  it("skor dan riwayat rusak ditangani", () => {
    expect(iqEstimate(0, 20).score).toBe(70);
    expect(iqEstimate(20, 20).score).toBe(135);
    expect(parseHistory("{rusak")).toEqual([]);
    expect(parseHistory('[{"mode":"x"}]')).toEqual([]);
  });
});

describe("backup riwayat psikotes", () => {
  it("ikut diekspor dan pulih lewat impor", async () => {
    const data = new Map<string, string>();
    vi.stubGlobal("localStorage", { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) });
    vi.stubGlobal("window", { dispatchEvent: () => true, addEventListener: () => {} });
    const { exportJson, importJson } = await import("./store");
    const run = { mode: "kraepelin", date: "2026-12-24T00:00:00.000Z", correct: 1, total: 2, seconds: 300 };
    data.set(PSIKOTES_KEY, JSON.stringify([run]));
    const backup = exportJson();
    data.clear();
    expect(importJson(backup)).toEqual({ ok: true });
    expect(parseHistory(data.get(PSIKOTES_KEY)!)).toEqual([run]);
    vi.unstubAllGlobals();
  });
});
