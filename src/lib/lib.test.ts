import { describe, expect, it } from "vitest";
import { detectRisk } from "./safety";
import { levelInfo, pickMainQuest, rankQuests, xpOf, growthOf, QUESTS, questById } from "./quests";
import { stateSchema, type BloomState } from "./schema";
import { mergeCloud } from "./merge";

const base = (): BloomState => ({
  v: 1,
  updatedAt: "2026-12-18T00:00:00.000Z",
  profile: { onboarded: true, focusArea: null, followUp: null },
  settings: { animations: true, gamification: true, cloudSync: false, cloudJournal: false },
  completions: [],
  skips: [],
  entries: [],
});
const now = new Date("2026-12-18T10:00:00.000Z");

describe("detectRisk", () => {
  it("menangkap sinyal risiko ID dan EN", () => {
    for (const t of ["aku ingin bunuh diri", "pengen mati aja", "I want to die", "thinking about self-harm", "gak mau hidup lagi"]) {
      expect(detectRisk(t), t).toBe(true);
    }
  });
  it("tidak memicu pada kalimat biasa", () => {
    for (const t of ["mau mati lampu nanti malam", "tugasnya bikin capek", "aku scroll terus saat bosan", "mati gaya di kelas"]) {
      expect(detectRisk(t), t).toBe(false);
    }
  });
});

describe("level & xp", () => {
  it("level naik di 40, 120, 240 XP", () => {
    expect(levelInfo(0).level).toBe(1);
    expect(levelInfo(39).level).toBe(1);
    expect(levelInfo(40).level).toBe(2);
    expect(levelInfo(120).level).toBe(3);
    expect(levelInfo(240).level).toBe(4);
  });
  it("xp dan growth dihitung dari completions, id tak dikenal diabaikan", () => {
    const s = base();
    s.completions = [
      { id: "b-habit", at: now.toISOString(), rating: 4 },
      { id: "f-check", at: now.toISOString(), rating: null },
      { id: "hilang", at: now.toISOString(), rating: null },
    ];
    expect(xpOf(s)).toBe(questById("b-habit")!.xp + questById("f-check")!.xp);
    expect(growthOf(s, "brain")).toBe(1);
    expect(growthOf(s, "focus")).toBe(1);
  });
});

describe("pemilihan misi", () => {
  it("hormati area: digital hanya Brain Forest", () => {
    const s = base();
    s.profile.focusArea = "digital";
    expect(rankQuests(s, now).every((q) => q.world === "brain")).toBe(true);
  });
  it("utamakan yang belum pernah dilakukan", () => {
    const s = base();
    s.profile.focusArea = "fokus";
    const first = pickMainQuest(s, now)!;
    s.completions.push({ id: first.id, at: now.toISOString(), rating: null });
    expect(pickMainQuest(s, now)!.id).not.toBe(first.id);
  });
  it("misi yang dilewati tidak muncul 24 jam", () => {
    const s = base();
    s.profile.focusArea = "fokus";
    const first = pickMainQuest(s, now)!;
    s.skips.push({ id: first.id, at: now.toISOString() });
    expect(rankQuests(s, now).map((q) => q.id)).not.toContain(first.id);
  });
  it("refleksi mingguan butuh catatan dan selang 7 hari", () => {
    const s = base();
    s.profile.focusArea = "digital";
    expect(rankQuests(s, now).map((q) => q.id)).not.toContain("b-weekly");
    s.entries = Array.from({ length: 3 }, (_, i) => ({ id: String(i), type: "habit-checkin" as const, at: now.toISOString(), data: {} }));
    expect(rankQuests(s, now).map((q) => q.id)).toContain("b-weekly");
    s.completions.push({ id: "b-weekly", at: now.toISOString(), rating: null });
    expect(rankQuests(s, now).map((q) => q.id)).not.toContain("b-weekly");
  });
  it("selalu ada misi untuk dipilih", () => {
    const s = base();
    s.completions = QUESTS.map((q) => ({ id: q.id, at: now.toISOString(), rating: null }));
    expect(pickMainQuest(s, now)).not.toBeNull();
  });
});

describe("schema & merge", () => {
  it("menolak data rusak", () => {
    expect(stateSchema.safeParse({ v: 2 }).success).toBe(false);
    expect(stateSchema.safeParse(base()).success).toBe(true);
  });
  it("cloud lebih baru menang, lokal lebih baru tetap", () => {
    const local = base();
    const { entries, ...progress } = { ...base(), updatedAt: "2026-12-19T00:00:00.000Z" };
    void entries;
    expect(mergeCloud(local, { progress, journal: null })?.updatedAt).toBe("2026-12-19T00:00:00.000Z");
    expect(mergeCloud({ ...local, updatedAt: "2026-12-20T00:00:00.000Z" }, { progress, journal: null })).toBeNull();
  });
  it("jurnal lokal dipertahankan bila sinkron jurnal mati", () => {
    const local = base();
    local.entries = [{ id: "1", type: "habit-checkin", at: now.toISOString(), data: {} }];
    const { entries, ...progress } = { ...base(), updatedAt: "2026-12-19T00:00:00.000Z" };
    void entries;
    expect(mergeCloud(local, { progress, journal: [] })?.entries).toHaveLength(1);
  });
});
