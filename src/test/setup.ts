import { afterEach } from "vitest";

// Bersihkan DOM dan penyimpanan antar tes komponen (tes logika murni berjalan tanpa DOM).
afterEach(async () => {
  if (typeof document === "undefined") return;
  const { cleanup } = await import("@testing-library/react");
  cleanup();
  localStorage.clear();
});
