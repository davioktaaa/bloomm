import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { QUESTS } from "../src/lib/quests";
import { LESSONS, optionOrder } from "../src/lib/lessons";
import { TOOL_SLUGS } from "../src/lib/schema";

const PAGES = ["/", "/privacy", "/login", "/onboarding", "/home", "/worlds", "/worlds/brain-forest", "/quests", "/quests/b-habit", "/arcade", "/psikotes", "/wonder", "/belajar", "/belajar/brain-loop", "/ai", "/journey", "/profile", "/tools/focus-timer"];

const seed = {
  v: 1, updatedAt: "2026-12-01T00:00:00.000Z",
  profile: { onboarded: true, focusArea: null, followUp: null },
  settings: { animations: true, gamification: true, cloudSync: false, cloudJournal: false },
  completions: [], skips: [], questProgress: [], entries: [], cards: [],
};

let errors: string[] = [];
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(e.message));
});
test.afterEach(() => expect(errors.filter((e) => !e.includes("404 (Not Found)"))).toEqual([]));

/** Isi data tamu sekali saja, sehingga reload tetap memakai data hasil interaksi. */
async function guest(page: Page, extra: Record<string, unknown> = {}) {
  await page.addInitScript((items) => {
    if (sessionStorage.getItem("seeded")) return;
    sessionStorage.setItem("seeded", "1");
    for (const [k, v] of Object.entries(items)) localStorage.setItem(k, JSON.stringify(v));
  }, { "bloom:v1": seed, ...extra });
}
const stored = (page: Page, key: string) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "null"), key);

test("semua halaman: tanpa error, tanpa overflow, lolos axe", async ({ page }) => {
  await guest(page);
  const problems: string[] = [];
  for (const path of PAGES) {
    await page.goto(path);
    await expect(page.locator("h1").first()).toBeAttached();
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (overflow > 0) problems.push(`${path}: overflow ${overflow}px`);
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    for (const v of violations) problems.push(`${path}: ${v.id} -> ${v.nodes.slice(0, 2).map((n) => n.target.join(" ")).join(" | ")}`);
  }
  expect(problems).toEqual([]);
});

test("semua alat dan misi bisa dibuka", async ({ page }) => {
  await guest(page);
  for (const path of [...TOOL_SLUGS.map((s) => `/tools/${s}`), ...QUESTS.map((q) => `/quests/${q.id}`)]) {
    await page.goto(path);
    await expect(page.locator("main h1"), path).toBeVisible();
    await expect(page.getByText("Memuat alat…")).toHaveCount(0);
    await expect(page.getByText(/tersandung|perlu dimuat ulang/), path).toHaveCount(0);
  }
});

test("tamu baru: onboarding sampai beranda, bertahan setelah refresh", async ({ page }) => {
  await page.goto("/home");
  await expect(page).toHaveURL(/onboarding/);
  await page.getByRole("button", { name: "Ayo mulai" }).click();
  await page.getByText("Belum tahu", { exact: true }).click();
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Mengerti, lanjut" }).click();
  await page.getByRole("button", { name: "Nanti saja" }).click();
  await expect(page).toHaveURL(/\/home$/);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Duniamu" })).toBeVisible();
});

test("misi offline: checklist, selesai, XP", async ({ page }) => {
  await guest(page);
  const quest = QUESTS.find((q) => q.kind === "offline")!;
  await page.goto(`/quests/${quest.id}`);
  await page.getByRole("button", { name: "Mulai", exact: true }).click();
  const done = page.getByRole("button", { name: "Sudah kulakukan" });
  await expect(done).toBeDisabled();
  for (const box of await page.getByRole("checkbox").all()) await box.check();
  await done.click();
  await page.getByRole("button", { name: "Selesaikan misi" }).click();
  await expect(page.getByText(`+${quest.xp} XP`)).toBeVisible();
  expect((await stored(page, "bloom:v1")).completions).toHaveLength(1);
});

test("alat: simpan, muncul di perjalanan, hapus", async ({ page }) => {
  await guest(page);
  await page.goto("/tools/intention");
  await page.getByLabel("Jika…").fill("aku bosan");
  await page.getByLabel("Maka aku akan…").fill("minum air");
  await page.getByRole("button", { name: "Simpan rencana" }).click();
  await page.goto("/journey");
  await expect(page.getByText("Jika aku bosan, maka minum air")).toBeVisible();
  await page.getByRole("button", { name: /Hapus catatan/ }).click();
  await expect(page.getByText("Belum ada jejak")).toBeVisible();
});

test("teks berisiko: kartu bantuan tampil, tidak disimpan", async ({ page }) => {
  await guest(page);
  await page.goto("/tools/intention");
  await page.getByLabel("Jika…").fill("aku ingin bunuh diri");
  await page.getByLabel("Maka aku akan…").fill("diam");
  await page.getByRole("button", { name: "Simpan rencana" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Terima kasih sudah menuliskannya" })).toBeVisible();
  expect((await stored(page, "bloom:v1")).entries).toHaveLength(0);
});

test("arcade: arsip lama tetap ada setelah main; reaksi salah-ketuk terlihat", async ({ page }) => {
  const archive = [{ id: "old", game: "memory", score: 9, xp: 5, date: "2026-01-01", detail: "lama" }];
  await guest(page, { "bloom-arcade-v2": { xp: 5, runs: [], archive, best: {} } });
  await page.goto("/arcade");
  await expect(page.getByText("Pasangan Kartu (arsip)")).toBeVisible();
  const card = page.locator("article").filter({ hasText: "Teka-teki Logika" });
  await card.getByRole("button", { name: "Main →" }).click();
  await page.getByRole("button", { name: "Mulai permainan" }).click();
  for (let i = 0; i < 5; i++) {
    await page.locator("div.grid-cols-2 button").first().click({ timeout: 15_000 });
    await page.getByRole("button", { name: i === 4 ? "Lihat hasil" : "Soal berikutnya →" }).click();
  }
  await expect(page.getByText("Sesi selesai")).toBeVisible();
  const saved = await stored(page, "bloom-arcade-v2");
  expect(saved.archive).toEqual(archive);
  expect(saved.runs).toHaveLength(1);

  await page.getByRole("button", { name: "Kembali ke permainan", exact: true }).click();
  await page.locator("article").filter({ hasText: "Uji Reaksi" }).getByRole("button", { name: "Main →" }).click();
  await page.getByRole("button", { name: "Mulai permainan" }).click();
  const pad = page.getByRole("button", { name: /TUNGGU/ });
  await pad.click();
  await expect(pad).toHaveText(/TERLALU CEPAT/);
  await expect(pad).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  for (let i = 0; i < 5; i++) await page.getByRole("button", { name: "KETUK SEKARANG!" }).click({ timeout: 15_000 });
  await expect(page.getByText("Sesi selesai")).toBeVisible();
  expect((await stored(page, "bloom-arcade-v2")).runs).toHaveLength(2);
});

test("arcade: data rusak tidak ditimpa saat halaman dibuka", async ({ page }) => {
  await guest(page, { "bloom-arcade-v2": "bukan objek" });
  await page.goto("/arcade");
  await expect(page.getByRole("heading", { name: "PERMAINAN BLOOM" })).toBeVisible();
  expect(await stored(page, "bloom-arcade-v2")).toBe("bukan objek");
});

test("jelajah: dialog, poin tersimpan, ekosistem", async ({ page }) => {
  await guest(page);
  await page.goto("/wonder");
  const card = page.getByRole("button", { name: /Gurita punya tiga jantung/ });
  await card.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.reload();
  await expect(page.getByText("✓ Ditemukan")).toBeVisible();
  await page.getByRole("button", { name: /Rangkai Ekosistem/ }).click();
  for (const n of ["Tumbuhan", "Serangga", "Katak", "Ular", "Elang"]) await page.getByRole("button", { name: new RegExp(n) }).last().click();
  await page.getByRole("button", { name: "Periksa urutan" }).click();
  await expect(page.getByText("tersusun dengan tepat")).toBeVisible();
});

test("profil: ekspor lalu hapus semua", async ({ page }) => {
  await guest(page);
  await page.goto("/profile");
  const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Ekspor (JSON)" }).click()]);
  expect(file.suggestedFilename()).toMatch(/^bloom-data-.*\.json$/);
  await page.getByRole("button", { name: "Hapus semua data" }).click();
  await page.getByRole("button", { name: "Ya, hapus semuanya" }).click();
  await expect(page).toHaveURL(/\/$/);
  expect(await stored(page, "bloom:v1")).toBeNull();
});

test("skenario error: 404 dan header keamanan", async ({ page }) => {
  const res = await page.goto("/tidak-ada");
  expect(res?.status()).toBe(404);
  expect(res?.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(res?.headers()["x-content-type-options"]).toBe("nosniff");
  await page.goto("/login");
  await expect(page.getByText("Masuk belum tersedia")).toBeVisible();
});

test("menu bawah muat di layar 320-430px", async ({ page }) => {
  await guest(page);
  for (const width of [320, 360, 390, 430]) {
    await page.setViewportSize({ width, height: 700 });
    for (const path of ["/home", "/journey", "/arcade"]) {
      await page.goto(path);
      await expect(page.locator("nav ul li a").last()).toBeVisible();
      const clipped = await page.evaluate(() =>
        [...document.querySelectorAll("nav ul li a")].filter((a) => {
          const label = a.querySelector("span:last-child")!.getBoundingClientRect();
          const box = a.getBoundingClientRect();
          return box.right > innerWidth + 0.5 || box.left < -0.5 || label.width > box.width + 0.5;
        }).map((a) => a.textContent),
      );
      expect(clipped, `${path} @${width}`).toEqual([]);
    }
  }
});

test("lebar tablet dan sekitarnya tidak bisa digeser ke samping", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("bloom:v1", JSON.stringify({ v: 1, updatedAt: "2026-12-01T00:00:00.000Z", profile: { onboarded: true, focusArea: null, followUp: null }, settings: { animations: true, gamification: true, cloudSync: false, cloudJournal: false }, completions: [], skips: [], questProgress: [], entries: [], cards: [] })));
  for (const width of [768, 820, 1024]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/home");
    await expect(page.getByRole("navigation", { name: "Navigasi utama" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `lebar ${width}`).toBeLessThanOrEqual(1);
  }
});

test("semua pelajaran bisa dimainkan sampai selesai, salah jawab diulang", async ({ page }) => {
  test.setTimeout(240_000);
  await guest(page);
  for (const [n, lesson] of LESSONS.entries()) {
    await page.goto(`/belajar/${lesson.id}`);
    for (let i = 0; i < lesson.cards.length; i++) {
      await page.getByRole("button", { name: i === lesson.cards.length - 1 ? "Mulai kuis" : "Lanjut" }).click();
    }
    // pelajaran pertama: jawab salah sekali
    const queue = [...lesson.quiz];
    let wrong = n === 0;
    while (queue.length) {
      const q = queue.shift()!;
      await expect(page.getByRole("heading", { name: q.q })).toBeVisible();
      const option = wrong ? 1 : 0;
      expect(optionOrder(q.q)).toContain(option);
      await page.getByRole("button", { name: q.options[option], exact: true }).click();
      if (wrong) queue.push(q);
      wrong = false;
      await page.getByRole("button", { name: "Lanjut", exact: true }).click();
    }
    await expect(page.getByRole("heading", { name: "Pelajaran selesai!" })).toBeVisible();
  }
  const saved = await stored(page, "bloom:lessons:v1");
  expect(Object.keys(saved)).toHaveLength(LESSONS.length);
  expect(saved[LESSONS[0].id].score).toBe(2);
  await page.goto("/belajar");
  await expect(page.getByText("Selesai, skor 3/3")).toHaveCount(LESSONS.length - 1);
});

test("impor backup: progres pelajaran pulih, sinkron cloud tidak ikut menyala", async ({ page }) => {
  await guest(page);
  await page.goto("/profile");
  const backup = { format: "bloom-backup", version: 3, state: { ...seed, settings: { ...seed.settings, cloudSync: true, cloudJournal: true } }, arcade: null, arcadeV1: null, wonder: null, lessons: { "brain-loop": { at: "2026-12-20T00:00:00.000Z", score: 3 } } };
  await page.locator('input[type="file"]').setInputFiles({ name: "b.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(backup)) });
  await expect(page.getByText("Data berhasil dipulihkan.", { exact: false })).toBeVisible();
  expect((await stored(page, "bloom:v1")).settings).toMatchObject({ cloudSync: false, cloudJournal: false });
  expect((await stored(page, "bloom:lessons:v1"))["brain-loop"].score).toBe(3);
});

test("mini game bisa dimainkan", async ({ page }) => {
  await guest(page);
  await page.goto("/tools/game-tukar-cepat");
  await page.getByRole("button", { name: "Main" }).click();
  await expect(page.getByText("Ronde 1 / 8")).toBeVisible();

  await page.goto("/tools/game-bintang-jatuh");
  await page.getByRole("button", { name: "Main" }).click();
  await page.getByRole("button", { name: /Bintang emas|Komet|Lonceng/ }).first().dispatchEvent("pointerdown");
  await expect(page.getByText("Simpan skor")).toBeVisible({ timeout: 45_000 });

  await page.goto("/tools/game-pasangan-kartu");
  await page.getByRole("button", { name: "Main" }).click();
  await expect(page.getByRole("button", { name: "Kartu tertutup" })).toHaveCount(12);
  await page.getByRole("button", { name: "Kartu tertutup" }).first().click();
  await expect(page.getByRole("button", { name: "Kartu tertutup" })).toHaveCount(11);

  await page.goto("/tools/game-sortir-nilai");
  await page.getByRole("button", { name: "Main" }).click();
  for (let i = 0; i < 14; i++) await page.getByRole("button", { name: i < 3 ? "Penting buatku" : "Lewati" }).click();
  await expect(page.getByRole("button", { name: "Simpan nilai-nilaiku" })).toBeEnabled();

  await page.goto("/arcade");
  await page.getByText("Teka-teki Logika").first().waitFor();
});

test("AI: tanpa kunci tidak Connected, kunci tak bocor, materi AI bisa dimainkan", async ({ page }) => {
  await guest(page);
  await page.goto("/ai");
  await expect(page.getByText("Disconnected")).toBeVisible();
  await expect(page.getByText("Belum ada API key.")).toBeVisible();

  const post = (data: object, origin = "http://localhost:3100") => page.request.post("/api/ai", { data, headers: { origin } });
  expect((await post({ action: "test" }, "https://jahat.example")).status()).toBe(403);
  expect((await post({ action: "save", key: "pendek" })).status()).toBe(400);
  expect((await (await post({ action: "test" })).json()).status).toBe("not_configured");

  // kunci tidak valid dikirim ke Google sungguhan (atau gagal jaringan); tidak boleh Connected
  await page.getByLabel("API key milikmu").fill("AIzaSyKUNCI-PALSU-UNTUK-UJI-000000000");
  await page.getByRole("button", { name: "Simpan dan uji" }).click();
  await expect(page.getByText("Koneksi gagal")).toBeVisible({ timeout: 30_000 });
  errors = errors.filter((e) => !e.includes("502")); // memang diharapkan
  await expect(page.getByText("Disconnected")).toBeVisible();
  const config = await (await page.request.get("/api/ai")).text();
  expect(config).not.toContain("KUNCI-PALSU");
  expect(await page.evaluate(() => document.cookie)).not.toContain("KUNCI-PALSU");
  await page.getByRole("button", { name: "Hapus kunci" }).click();
  await expect(page.getByText("Belum ada API key.")).toBeVisible();

  // respons AI ditiru hanya untuk menguji tampilan, bukan koneksi
  const quiz = [1, 2, 3].map((n) => ({ q: `Soal ${n}?`, correct: "Benar", wrong: ["Salah satu", "Salah dua"], why: "Karena." }));
  await page.route("**/api/ai", (route) => route.fulfill({ json: { ok: true, lesson: { title: "Materi Uji", emoji: "🧪", hook: "Hook", cards: [1, 2, 3, 4].map((n) => ({ title: `Kartu ${n}`, body: "Isi" })), quiz } } }));
  await page.goto("/belajar");
  await page.getByLabel("Topik").fill("Lubang hitam");
  await page.getByRole("button", { name: "Buat materi" }).click();
  await expect(page.getByRole("heading", { name: "Kartu 1" })).toBeVisible();
  await page.reload();
  await expect(page.getByText("Dibuat AI, bisa salah")).toBeVisible();
});
