import { describe, expect, it } from "vitest";
import { FOLLOW_UPS, QUESTS, followUpQuestId, pickMainQuest, rankQuests, questById } from "./quests";
import { TOOL_SLUGS, type BloomState } from "./schema";
import { dayPartOf, describeEntry, focusPatterns } from "./insights";

const base = (): BloomState => ({
  v: 1,
  updatedAt: "2026-12-18T00:00:00.000Z",
  profile: { onboarded: true, focusArea: null, followUp: null },
  settings: { animations: true, gamification: true, cloudSync: false, cloudJournal: false },
  completions: [],
  skips: [],
  entries: [],
});
const now = new Date("2026-12-19T10:00:00");

describe("data misi", () => {
  it("id misi unik dan setiap alat yang dirujuk terdaftar", () => {
    const ids = QUESTS.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const q of QUESTS) if (q.tool) expect(TOOL_SLUGS).toContain(q.tool);
  });
  it("misi offline punya langkah; misi alat tidak", () => {
    for (const q of QUESTS) {
      if (q.kind === "offline") expect(q.steps?.length).toBeGreaterThan(0);
      else expect(q.tool).toBeDefined();
    }
  });
  it("setiap misi menyebut dasar metode", () => {
    for (const q of QUESTS) expect(q.basis.length).toBeGreaterThan(5);
  });
});

describe("jawaban follow-up onboarding", () => {
  it("setiap pilihan menunjuk misi yang ada di dunia yang sesuai", () => {
    for (const [area, def] of Object.entries(FOLLOW_UPS)) {
      for (const o of def!.options) {
        if (!o.quest) continue;
        const q = questById(o.quest);
        expect(q, o.label).toBeDefined();
        expect(q!.world).toBe(area === "digital" ? "brain" : "focus");
      }
    }
  });
  it("memilih jawaban mendahulukan misi yang cocok", () => {
    const s = base();
    s.profile.focusArea = "digital";
    s.profile.followUp = "Saat stres atau cemas";
    expect(pickMainQuest(s, now)!.id).toBe("b-urge");
    s.profile.focusArea = "fokus";
    s.profile.followUp = "Tugas terasa terlalu besar";
    expect(pickMainQuest(s, now)!.id).toBe("f-breakdown");
  });
  it("tanpa jawaban atau 'belum tahu', urutan normal dipakai", () => {
    const s = base();
    s.profile.focusArea = "digital";
    const normal = pickMainQuest(s, now)!.id;
    s.profile.followUp = "belum tahu";
    expect(pickMainQuest(s, now)!.id).toBe(normal);
    expect(followUpQuestId("digital", "belum tahu")).toBeNull();
    expect(followUpQuestId(null, "Saat bosan")).toBeNull();
  });
  it("misi pilihan tidak terus-menerus mengisi posisi pertama setelah dikerjakan", () => {
    const s = base();
    s.profile.focusArea = "digital";
    s.profile.followUp = "Saat stres atau cemas";
    s.completions.push({ id: "b-urge", at: now.toISOString(), rating: null });
    expect(rankQuests(s, now)[0].id).not.toBe("b-urge");
  });
});

describe("pola fokus", () => {
  const session = (iso: string, rating: number | null) => ({
    id: iso,
    type: "focus-timer" as const,
    at: iso,
    data: { actualMin: 20, rating },
  });
  it("butuh minimal 3 sesi", () => {
    const s = base();
    s.entries = [session("2026-12-18T09:00:00", 4), session("2026-12-17T09:00:00", 5)];
    expect(focusPatterns(s, now)).toBeNull();
  });
  it("mengelompokkan per bagian hari dan menghitung gangguan", () => {
    const s = base();
    s.entries = [
      session("2026-12-18T09:00:00", 4),
      session("2026-12-17T09:30:00", 2),
      session("2026-12-16T20:00:00", 5),
      { id: "d1", type: "distraction-journal", at: "2026-12-18T10:00:00", data: { kinds: ["Notifikasi", "Bosan"] } },
      { id: "d2", type: "distraction-journal", at: "2026-12-17T10:00:00", data: { kinds: ["Notifikasi"] } },
    ];
    const p = focusPatterns(s, now)!;
    expect(p.sessions).toBe(3);
    expect(p.parts.find((x) => x.part === "Pagi")).toMatchObject({ sessions: 2, avgRating: 3 });
    expect(p.parts.find((x) => x.part === "Malam")).toMatchObject({ sessions: 1, avgRating: 5 });
    expect(p.distractions[0]).toEqual(["Notifikasi", 2]);
  });
  it("bagian hari", () => {
    expect(dayPartOf("2026-12-18T06:00:00")).toBe("Pagi");
    expect(dayPartOf("2026-12-18T12:00:00")).toBe("Siang");
    expect(dayPartOf("2026-12-18T16:00:00")).toBe("Sore");
    expect(dayPartOf("2026-12-18T23:00:00")).toBe("Malam");
    expect(dayPartOf("2026-12-18T03:00:00")).toBe("Malam");
  });
});

describe("describeEntry untuk alat baru", () => {
  it("ringkas satu baris", () => {
    expect(describeEntry({ id: "1", type: "activity-deck", at: "x", data: { picked: "Jalan santai" } })).toContain("Jalan santai");
    expect(describeEntry({ id: "2", type: "env-builder", at: "x", data: { picks: ["Air minum sudah siap"], annoying: "" } })).toContain("Air minum");
  });
});
