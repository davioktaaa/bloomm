// Tes asap: jalankan `npm run build` dulu, lalu `npm run smoke`.
// Menyalakan server produksi sementara dan memastikan semua rute utama menjawab 200
// serta halaman kunci memuat teks penting (batasan, nomor bantuan, status konten).
import { spawn } from "node:child_process";

const PORT = process.env.SMOKE_PORT ?? "3217";
const base = `http://127.0.0.1:${PORT}`;
const server = spawn("npx", ["next", "start", "-p", PORT], { stdio: "ignore", detached: false });

const must = [
  ["/", ["Yang bukan kami", "Janji kami"]],
  ["/privacy", ["119 ekstensi 8", "112", "belum ditinjau tenaga profesional", "Hapus akun"]],
  ["/login", ["Masuk"]],
  ["/onboarding", []],
  ["/home", []],
  ["/worlds", []],
  ["/worlds/brain-forest", []],
  ["/worlds/focus-kingdom", []],
  ["/quests", []],
  ["/journey", []],
  ["/profile", []],
  ["/tools/activity-deck", []],
  ["/tools/env-builder", []],
  ["/quests/b-deck", []],
  ["/quests/f-envbuild", []],
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
try {
  for (let i = 0; i < 40; i++) {
    try {
      if ((await fetch(base + "/")).ok) break;
    } catch {}
    await sleep(500);
  }
  for (const [path, texts] of must) {
    const res = await fetch(base + path);
    const html = await res.text();
    const missing = texts.filter((t) => !html.includes(t));
    const ok = res.status === 200 && missing.length === 0;
    if (!ok) failed++;
    console.log(`${ok ? "OK  " : "GAGAL"} ${res.status} ${path}${missing.length ? "  tidak memuat: " + missing.join(", ") : ""}`);
  }
  for (const path of ["/quests/tidak-ada", "/tools/tidak-ada", "/worlds/dreamland"]) {
    const res = await fetch(base + path);
    const ok = res.status === 404;
    if (!ok) failed++;
    console.log(`${ok ? "OK  " : "GAGAL"} ${res.status} ${path} (harus 404)`);
  }
} finally {
  server.kill("SIGTERM");
}
process.exit(failed ? 1 : 0);
