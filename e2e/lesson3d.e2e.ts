import { expect, test, type Page } from "@playwright/test";
test("delapan model 3D tampil tanpa error", async ({ page }) => {
  const errors: string[] = []; page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => localStorage.setItem("bloom:v1", JSON.stringify({ v: 1, updatedAt: "2026-12-01T00:00:00.000Z", profile: { onboarded: true, focusArea: null, followUp: null }, settings: { animations: true, gamification: true, cloudSync: false, cloudJournal: false }, completions: [], skips: [], questProgress: [], entries: [], cards: [] })));
  await page.goto("/wonder");
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.getByRole("button", { name: /Materi Animasi/ }).click();
  const nav = page.getByRole("navigation", { name: "Pilih materi animasi" });
  await expect(nav.getByRole("button")).toHaveCount(8);
  let i = 0;
  for (const b of await nav.getByRole("button").all()) { await b.click(); await expect(page.locator("canvas")).toBeVisible(); await page.waitForTimeout(700); await page.locator("canvas").screenshot({ path: `test-results/${test.info().project.name}-${i++}.png` }); }
  expect(errors).toEqual([]);
});

const seed = { v: 1, updatedAt: "2026-12-01T00:00:00.000Z", profile: { onboarded: true, focusArea: null, followUp: null }, settings: { animations: true, gamification: true, cloudSync: false, cloudJournal: false }, completions: [], skips: [], questProgress: [], entries: [], cards: [] };
async function open(page: Page) {
  await page.addInitScript((v) => localStorage.setItem("bloom:v1", JSON.stringify(v)), seed);
  await page.goto("/wonder");
  await page.getByRole("button", { name: /Materi Animasi/ }).click();
}
const shot = async (page: Page) => { await page.waitForTimeout(600); return (await page.locator("canvas").screenshot()).toString("base64"); };

test("reduced motion, putar, jeda, seret, ulangi", async ({ page }) => {
  await open(page);
  const still = await shot(page);
  expect(await shot(page)).toBe(still);
  await page.getByRole("button", { name: "Putar", exact: true }).click();
  expect(await shot(page)).not.toBe(still);
  await page.getByRole("button", { name: "Jeda", exact: true }).click();
  const paused = await shot(page);
  const box = (await page.locator("canvas").boundingBox())!;
  await page.mouse.move(box.x + 80, box.y + 100); await page.mouse.down(); await page.mouse.move(box.x + 220, box.y + 160, { steps: 8 }); await page.mouse.up();
  expect(await shot(page)).not.toBe(paused);
  await page.getByRole("button", { name: "Ulangi" }).click();
  await expect(page.locator("canvas")).toHaveCount(1);
});

test("zoom mouse dan cubit layar sentuh", async ({ page, isMobile }) => {
  await open(page);
  await page.locator("canvas").scrollIntoViewIfNeeded();
  const before = await shot(page);
  const box = (await page.locator("canvas").boundingBox())!;
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  if (isMobile) {
    const cdp = await page.context().newCDPSession(page);
    const touch = (type: "touchStart" | "touchMove" | "touchEnd", d?: number) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: d === undefined ? [] : [{ x: x - d, y, id: 1 }, { x: x + d, y, id: 2 }] });
    await touch("touchStart", 30); for (let d = 40; d <= 120; d += 20) await touch("touchMove", d); await touch("touchEnd");
  } else { await page.mouse.move(x, y); await page.mouse.wheel(0, -500); }
  expect(await shot(page)).not.toBe(before);
});

test("ganti materi berulang tidak menumpuk konteks WebGL", async ({ page }) => {
  const warnings: string[] = []; page.on("console", (m) => { if (/WebGL contexts|context lost/i.test(m.text()) && m.type() !== "log") warnings.push(m.text()); });
  await open(page);
  const buttons = await page.getByRole("navigation", { name: "Pilih materi animasi" }).getByRole("button").all();
  for (let i = 0; i < 24; i++) { await buttons[i % 8].click(); await expect(page.locator("canvas")).toHaveCount(1); await page.waitForTimeout(150); }
  expect(warnings).toEqual([]);
});

test("tanpa WebGL tampil visual cadangan", async ({ page }) => {
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
  await open(page);
  await expect(page.locator(".bloom-visual")).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(0);
});

test("animasi dimatikan di pengaturan: pindah materi tetap diam", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript((v) => localStorage.setItem("bloom:v1", JSON.stringify(v)), { ...seed, settings: { ...seed.settings, animations: false } });
  await page.goto("/wonder");
  await page.getByRole("button", { name: /Materi Animasi/ }).click();
  await expect(page.getByRole("button", { name: "Putar", exact: true })).toBeVisible();
  await page.getByRole("button", { name: /Struktur Atom/ }).click();
  await expect(page.getByRole("button", { name: "Putar", exact: true })).toBeVisible();
});

test("setiap tahap tektonik dan gunung api bisa ditampilkan", async ({ page }) => {
  const errors: string[] = []; page.on("pageerror", (e) => errors.push(e.message));
  await open(page);
  for (const [topic, stages] of [[/Lempeng Tektonik/, ["Litosfer", "Konvergen", "Divergen"]], [/Gunung Api/, ["Magma", "Tekanan", "Erupsi"]]] as const) {
    await page.getByRole("button", { name: topic }).click();
    let i = 0;
    for (const stage of stages) {
      await page.getByRole("button", { name: new RegExp(`^${i + 1}\\. ${stage}`) }).click();
      await page.waitForTimeout(600);
      await page.locator("canvas").screenshot({ path: `test-results/${test.info().project.name}-${stages[0]}-${i++}.png` });
    }
  }
  expect(errors).toEqual([]);
});

test("Ulangi mengembalikan tahap dan kecepatan awal", async ({ page }) => {
  await open(page);
  await page.getByLabel("Kecepatan").selectOption("1.5");
  await page.getByRole("button", { name: /^3\. Planet luar/ }).click();
  await page.getByRole("button", { name: "Ulangi" }).click();
  await expect(page.getByLabel("Kecepatan")).toHaveValue("1");
  await expect(page.getByRole("button", { name: /^1\. Matahari/ })).toHaveAttribute("aria-pressed", "true");
});

test("renderer WebGL gagal: pesan muncul, halaman tetap utuh", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext; let probed = false;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      if (type.startsWith("webgl")) { if (probed) return null; probed = true; }
      return (original as (...a: unknown[]) => unknown).call(this, type, ...rest);
    } as typeof original;
  });
  await open(page);
  await expect(page.getByRole("alert").filter({ hasText: "Model 3D gagal dimuat" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Pusat Tata Surya" })).toBeVisible();
});
