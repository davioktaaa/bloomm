import { generatedSchema, statusFromHttp } from "./ai-shared";
import { parseAiLessons } from "./lessons";
import { detectRisk as risk } from "./safety";
import { LESSONS, optionOrder, parseProgress } from "./lessons";
import { describe, expect, it } from "vitest";
import { detectRisk, checkTextSafety } from "./safety";
import { levelInfo, pickMainQuest, rankQuests, xpOf, growthOf, QUESTS, questById, isChecklistComplete } from "./quests";
import { TOOL_SLUGS, stateSchema, type BloomState } from "./schema";
import { mergeCloud } from "./merge";
import { dueCards, gradeCard } from "./learning";
import { sleepDurationMin, sleepStats, within } from "./insights";
import { addArcadeRun, arcadeXpForRun } from "./arcade";
import type { Card } from "./schema";

const base = (): BloomState => ({
  v: 1,
  updatedAt: "2026-12-18T00:00:00.000Z",
  profile: { onboarded: true, focusArea: null, followUp: null },
  settings: { animations: true, gamification: true, cloudSync: false, cloudJournal: false },
  completions: [],
  skips: [],
  questProgress: [],
  entries: [],
  cards: [],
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
  it("mengembalikan status review tanpa menyimpan teks", () => {
    expect(checkTextSafety(["hari ini aku ingin bunuh diri"]).status).toBe("review");
    expect(checkTextSafety(["hari ini aku belajar matematika"]).status).toBe("clear");
  });
  it("mendokumentasikan batas deteksi: ungkapan tidak langsung dapat terlewat", () => {
    // Known false-negative limitation; detector must never be marketed as complete.
    expect(detectRisk("rasanya ingin menghilang saja")).toBe(false);
  });
});

describe("level & xp", () => {
  it("tidak memberi XP ketika gamifikasi dimatikan", () => {
    const s = base();
    s.completions = [{ id: "b-habit", at: now.toISOString(), rating: null, rewarded: false }];
    expect(xpOf(s)).toBe(0);
  });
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
      { id: "b-habit", at: now.toISOString(), rating: 4, rewarded: true },
      { id: "f-check", at: now.toISOString(), rating: null, rewarded: true },
      { id: "hilang", at: now.toISOString(), rating: null, rewarded: true },
    ];
    expect(xpOf(s)).toBe(questById("b-habit")!.xp + questById("f-check")!.xp);
    expect(growthOf(s, "brain")).toBe(1);
    expect(growthOf(s, "focus")).toBe(1);
    s.completions.push({ id: "b-habit", at: "2026-12-19T10:00:00.000Z", rating: 5, rewarded: true });
    expect(xpOf(s)).toBe(questById("b-habit")!.xp + questById("f-check")!.xp);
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
    s.completions.push({ id: first.id, at: now.toISOString(), rating: null, rewarded: true });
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
    s.completions.push({ id: "b-weekly", at: now.toISOString(), rating: null, rewarded: true });
    expect(rankQuests(s, now).map((q) => q.id)).not.toContain("b-weekly");
  });
  it("selalu ada misi untuk dipilih", () => {
    const s = base();
    s.completions = QUESTS.map((q) => ({ id: q.id, at: now.toISOString(), rating: null, rewarded: true }));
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
    expect(mergeCloud(local, { progress, journal: null, updatedAt: "2026-12-19T00:00:00.000Z" }).updatedAt).toBe("2026-12-19T00:00:00.000Z");
    expect(mergeCloud({ ...local, updatedAt: "2026-12-20T00:00:00.000Z" }, { progress, journal: null, updatedAt: "2026-12-19T00:00:00.000Z" }).updatedAt).toBe("2026-12-20T00:00:00.000Z");
  });
  it("jurnal lokal dipertahankan bila sinkron jurnal mati", () => {
    const local = base();
    local.entries = [{ id: "1", type: "habit-checkin", at: now.toISOString(), data: {} }];
    const { entries, ...progress } = { ...base(), updatedAt: "2026-12-19T00:00:00.000Z" };
    void entries;
    expect(mergeCloud(local, { progress, journal: [], updatedAt: "2026-12-19T00:00:00.000Z" }).entries).toHaveLength(1);
  });
  it("menggabungkan event progres independen tanpa menghapus duplikasi quest lintas tanggal", () => {
    const local = base();
    local.completions = [{ id: "b-habit", at: "2026-12-18T08:00:00.000Z", rating: 3, rewarded: true }];
    const cloud = base();
    cloud.completions = [{ id: "b-habit", at: "2026-12-19T08:00:00.000Z", rating: 4, rewarded: true }];
    const { entries, ...progress } = cloud;
    void entries;
    const merged = mergeCloud(local, { progress, journal: null, updatedAt: "2026-12-19T09:00:00.000Z" });
    expect(merged.completions).toHaveLength(2);
  });
  it("mempertahankan checklist quest dari perangkat dengan perubahan terbaru", () => {
    const local = base();
    local.questProgress = [{ id: "b-offline", checked: [true, false], updatedAt: "2026-12-19T08:00:00.000Z" }];
    const cloud = base();
    cloud.questProgress = [{ id: "b-offline", checked: [true, true], updatedAt: "2026-12-19T09:00:00.000Z" }];
    const { entries, ...progress } = cloud;
    void entries;
    expect(mergeCloud(local, { progress, journal: null, updatedAt: "2026-12-19T10:00:00.000Z" }).questProgress[0].checked).toEqual([true, true]);
  });
});

const card = (over: Partial<Card> = {}): Card => ({
  id: "c1", front: "q", back: "a", box: 1, due: now.toISOString(), misses: 0, createdAt: now.toISOString(), ...over,
});

describe("kartu Leitner", () => {
  it("benar naik kotak dan jatuh tempo lebih jauh", () => {
    const c = gradeCard(card(), true, now);
    expect(c.box).toBe(2);
    expect(new Date(c.due).getTime() - now.getTime()).toBe(86_400_000);
    expect(gradeCard(card({ box: 5 }), true, now).box).toBe(5);
  });
  it("salah kembali ke kotak 1 dan dihitung", () => {
    const c = gradeCard(card({ box: 4 }), false, now);
    expect(c.box).toBe(1);
    expect(c.misses).toBe(1);
    expect(c.due).toBe(now.toISOString());
  });
  it("dueCards hanya yang sudah jatuh tempo", () => {
    const future = new Date(now.getTime() + 86_400_000).toISOString();
    expect(dueCards([card(), card({ id: "c2", due: future })], now).map((c) => c.id)).toEqual(["c1"]);
  });
});

describe("statistik tidur", () => {
  it("durasi melewati tengah malam", () => {
    expect(sleepDurationMin("23:30", "06:00")).toBe(390);
    expect(sleepDurationMin("01:00", "08:00")).toBe(420);
    expect(sleepDurationMin("07:00", "07:00")).toBeNull();
    expect(sleepDurationMin("25:00", "07:00")).toBeNull();
  });
  it("rata-rata dan sebaran jam tidur", () => {
    const e = (bed: string, wake: string, quality: number) => ({
      id: bed, type: "sleep-diary" as const, at: now.toISOString(), data: { bed, wake, quality },
    });
    const st = sleepStats([e("23:00", "06:00", 4), e("00:30", "07:30", 2)]);
    expect(st.nights).toBe(2);
    expect(st.avgMin).toBe(420);
    expect(st.avgQuality).toBe(3);
    expect(st.bedSpreadMin).toBe(90);
  });
});

describe("misi modul baru", () => {
  it("setiap misi alat menunjuk alat yang ada, dan misi offline punya langkah", () => {
    for (const q of QUESTS) {
      if (q.kind === "tool") expect(TOOL_SLUGS).toContain(q.tool);
      else expect(q.steps?.length).toBeGreaterThan(0);
    }
  });
  it("area memilih dunia yang sesuai", () => {
    for (const [area, world] of [["tidur", "dream"], ["belajar", "academy"], ["arah", "compass"]] as const) {
      const s = base();
      s.profile.focusArea = area;
      expect(rankQuests(s, now).every((q) => q.world === world)).toBe(true);
    }
  });
  it("tinjauan tidur dan ulang kartu bergerbang", () => {
    const s = base();
    s.profile.focusArea = "tidur";
    expect(rankQuests(s, now).map((q) => q.id)).not.toContain("s-review");
    for (let i = 0; i < 3; i++) s.entries.push({ id: String(i), type: "sleep-diary", at: now.toISOString(), data: {} });
    expect(rankQuests(s, now).map((q) => q.id)).toContain("s-review");
    s.profile.focusArea = "belajar";
    expect(rankQuests(s, now).map((q) => q.id)).not.toContain("l-recall");
    s.cards.push({ id: "c", front: "q", back: "a", box: 1, due: now.toISOString(), misses: 0, createdAt: now.toISOString() });
    expect(rankQuests(s, now).map((q) => q.id)).toContain("l-recall");
  });
});


describe("reward BLOOM Arcade", () => {
  it("hanya memberi XP saat personal best meningkat", () => {
    expect(arcadeXpForRun(120, undefined, true)).toBeGreaterThan(0);
    expect(arcadeXpForRun(100, 100, true)).toBe(0);
    expect(arcadeXpForRun(99, 100, true)).toBe(0);
  });
  it("menghormati pengaturan gamifikasi dan skor tidak valid", () => {
    expect(arcadeXpForRun(500, undefined, false)).toBe(0);
    expect(arcadeXpForRun(Number.NaN, undefined, true)).toBe(0);
  });
});


describe("checklist misi offline", () => {
  it("tidak mengizinkan lanjut jika masih ada langkah yang belum dicentang", () => {
    expect(isChecklistComplete(3, [true, false, true])).toBe(false);
    expect(isChecklistComplete(3, [true, true])).toBe(false);
    expect(isChecklistComplete(3, [true, true, true])).toBe(true);
  });
  it("tidak menganggap checklist kosong sebagai misi yang selesai", () => {
    expect(isChecklistComplete(0, [])).toBe(false);
  });
});

describe("ketahanan merge dan waktu", () => {
  it("memilih versi jurnal dengan timestamp terbaru untuk ID yang sama", () => {
    const local = base();
    local.settings.cloudJournal = true;
    local.entries = [{ id: "same", type: "habit-checkin", at: "2026-12-18T08:00:00.000Z", data: { hours: "2 jam" } }];
    const cloud = base();
    cloud.settings.cloudJournal = true;
    cloud.entries = [{ id: "same", type: "habit-checkin", at: "2026-12-19T08:00:00.000Z", data: { hours: "4 jam" } }];
    const { entries, ...progress } = cloud;
    const merged = mergeCloud(local, { progress, journal: entries, updatedAt: "2026-12-19T09:00:00.000Z" });
    expect(merged.entries).toHaveLength(1);
    expect(merged.entries[0].data.hours).toBe("4 jam");
  });
  it("rentang hari tidak menerima tanggal masa depan atau tanggal invalid", () => {
    expect(within("2026-12-18T09:00:00.000Z", now, 1)).toBe(true);
    expect(within("2026-12-19T09:00:00.000Z", now, 1)).toBe(false);
    expect(within("bukan-tanggal", now, 1)).toBe(false);
    expect(within(now.toISOString(), now, -1)).toBe(false);
  });
});

describe("regresi audit", () => {
  it("hasil arcade baru tidak membuang arsip permainan lama", () => {
    const old = { id: "a", game: "memory", score: 1, xp: 5, date: "2026-01-01", detail: "x" };
    const next = addArcadeRun({ xp: 5, runs: [], archive: [old], best: {} }, { id: "b", game: "focus", score: 40, xp: 10, date: "2026-12-22", detail: "y" });
    expect(next.archive).toEqual([old]);
    expect(next.best.focus).toBe(40);
    expect(next.xp).toBe(15);
  });

  it("jurnal cloud digabung setelah jurnal dinyalakan di perangkat ini", () => {
    const local = base();
    local.updatedAt = "2026-12-01T00:00:00.000Z";
    local.settings = { ...local.settings, cloudSync: true, cloudJournal: true };
    const progress = { ...base(), updatedAt: "2026-12-18T00:00:00.000Z", settings: { ...base().settings, cloudSync: true, cloudJournal: true } };
    const merged = mergeCloud(local, { progress, journal: [{ id: "j1", type: "small-wins", at: now.toISOString(), data: {} }], updatedAt: progress.updatedAt });
    expect(merged.entries.map((e) => e.id)).toEqual(["j1"]);
  });
});

describe("pelajaran", () => {
  it("20 pelajaran unik, lengkap, pilihan soal tidak kembar", () => {
    expect(LESSONS).toHaveLength(20);
    expect(new Set(LESSONS.map((l) => l.id)).size).toBe(20);
    for (const l of LESSONS) {
      expect(TOOL_SLUGS).toContain(l.tool);
      expect(l.cards).toHaveLength(4);
      for (const q of l.quiz) {
        expect(new Set(q.options).size).toBe(3);
        expect([...optionOrder(q.q)].sort()).toEqual([0, 1, 2]);
      }
    }
  });
  it("progres rusak atau asing dibuang", () => {
    expect(parseProgress("{oops")).toEqual({});
    expect(parseProgress({ nope: { at: "2026-01-01", score: 1 }, "brain-loop": { at: "x", score: 1 } })).toEqual({});
  });
});

describe("audit", () => {
  it("persetujuan sinkron tidak ikut dari cloud", () => {
    const { entries, cards, ...progress } = { ...base(), updatedAt: "2026-12-20T00:00:00.000Z" };
    void entries; void cards;
    progress.settings = { ...progress.settings, cloudSync: true, cloudJournal: true };
    const merged = mergeCloud(base(), { progress, journal: null, updatedAt: progress.updatedAt });
    expect(merged.settings.cloudSync).toBe(false);
    expect(merged.settings.cloudJournal).toBe(false);
  });
  it("variasi bahasa sehari-hari terdeteksi", () => {
    for (const t of ["gamau hidup lagi", "ga mau idup", "mending aku mati"]) expect(risk(t), t).toBe(true);
    for (const t of ["mending mati lampu", "aku mau hidup sehat"]) expect(risk(t), t).toBe(false);
  });
});

describe("AI", () => {
  it("memetakan error Google ke status", () => {
    expect(statusFromHttp(400, "API key not valid. API_KEY_INVALID")).toBe("invalid_key");
    expect(statusFromHttp(429, "quota PerDay")).toBe("quota_exceeded");
    expect(statusFromHttp(429, "slow down")).toBe("rate_limited");
    expect(statusFromHttp(404, "model not found")).toBe("model_unavailable");
    expect(statusFromHttp(500, "")).toBe("server_error");
  });
  it("materi AI yang cacat ditolak", () => {
    expect(generatedSchema.safeParse({ title: "x" }).success).toBe(false);
    expect(parseAiLessons('[{"id":"ai-1"}]')).toEqual([]);
  });
});
