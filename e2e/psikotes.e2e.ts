import { expect, test } from "@playwright/test";

test("psikotes: kerjakan tes sampai hasil, riwayat tersimpan, tidak meluber di layar sempit", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/onboarding");
  await page.evaluate(() => {
    localStorage.setItem("bloom:v1", JSON.stringify({ v: 1, updatedAt: new Date().toISOString(), profile: { onboarded: true, focusArea: null, followUp: null }, settings: { animations: true, gamification: true, cloudSync: false, cloudJournal: false }, completions: [], skips: [], questProgress: [], entries: [], cards: [] }));
  });
  await page.goto("/psikotes");
  await page.screenshot({ path: "test-results/shot-menu.png", fullPage: true });
  await page.getByRole("button", { name: "Mulai Tes IQ Cepat" }).click();
  for (let i = 0; i < 20; i++) {
    await page.locator(".card-in button").first().click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    if (i === 17) await page.screenshot({ path: "test-results/shot-soal.png", fullPage: true });
    if (i < 19) await page.getByRole("button", { name: "Berikutnya" }).click();
  }
  await page.getByRole("button", { name: "Lihat hasil" }).click();
  await expect(page.getByText("Ini latihan, bukan tes IQ resmi")).toBeVisible();
  await page.screenshot({ path: "test-results/shot-hasil.png" });
  await page.getByRole("button", { name: "Pilih tes lain" }).click();
  await expect(page.getByRole("heading", { name: "Riwayat" })).toBeVisible();
  await page.getByRole("button", { name: /Sinonim/ }).click();
  await page.locator(".card-in button").first().click();
  await expect(page.locator(".card-in").getByText(/Tepat|Belum tepat/)).toBeVisible();
  expect(errors).toEqual([]);

  await page.goto("/psikotes");
  await page.clock.install();
  await page.getByRole("button", { name: "Mulai Kraepelin" }).click();
  const [a, b] = (await page.getByTestId("pair").innerText()).split(/\s+/).map(Number);
  await page.getByRole("button", { name: String((a + b) % 10), exact: true }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await page.screenshot({ path: "test-results/shot-kraepelin.png" });
  await page.clock.runFor(20 * 15_000 + 1000);
  await expect(page.getByText("1 benar dari 1 jawaban")).toBeVisible();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("bloom-psikotes-v1")!)[0]);
  expect(saved).toMatchObject({ mode: "kraepelin", correct: 1, total: 1 });
});
