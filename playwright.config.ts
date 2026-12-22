import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  testMatch: "*.e2e.ts",
  timeout: 90_000,
  workers: 2,
  reporter: "line",
  // Pakai Chrome terpasang; set PW_CHANNEL="" untuk Chromium bawaan Playwright (npx playwright install chromium).
  use: {
    baseURL: "http://localhost:3100",
    ...(process.env.PW_CHANNEL === "chrome" ? { channel: "chrome" as const } : {}),
    reducedMotion: "reduce",
    launchOptions: { args: ["--enable-webgl", "--use-gl=angle", "--use-angle=swiftshader"] },
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
    { name: "mobile", use: { ...devices["Pixel 7"], viewport: { width: 360, height: 740 } } },
  ],
  webServer: { command: "npm run start -- -p 3100", url: "http://localhost:3100", reuseExistingServer: false },
});
