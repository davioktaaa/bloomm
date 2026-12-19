import { describe, expect, it } from "vitest";
import { detectRisk, normalizeForRisk, HELP } from "./safety";

const SHOULD_FLAG = [
  "aku ingin bunuh diri",
  "bunuh-diri",
  "aku mau bundir",
  "pengen mati aja",
  "lebih baik aku mati",
  "gue mending mati aja",
  "mati aja deh",
  "pengen matiii",
  "pengen m4ti",
  "B U N U H  D I R I",
  "aku ingin mengakhiri hidupku",
  "capek hidup",
  "lelah banget sama hidup",
  "ngapain hidup",
  "hidup ini tidak ada artinya lagi",
  "nggak kuat lagi, pengen berhenti hidup",
  "gak mau hidup lagi",
  "pengen menghilang selamanya",
  "lebih baik aku tidak ada",
  "keluargaku lebih baik tanpa aku",
  "aku mau nyakitin diri sendiri",
  "aku mau sayat tanganku",
  "gantung diri",
  "pengen loncat dari gedung",
  "overdosis obat",
  "I want to die",
  "thinking about self-harm",
  "i dont want to live anymore",
  "kill myself",
  "better off dead",
];

const SHOULD_NOT_FLAG = [
  "mau mati lampu nanti malam",
  "mati gaya di kelas",
  "ingin mati rasa",
  "pengen mati kutu",
  "baterai hp mau mati",
  "hpku mau mati",
  "wifi mau mati",
  "lampu mati",
  "mati ketawa liat videonya",
  "tugasnya bikin capek",
  "capek banget sama tugas",
  "bosan dengan tugas",
  "buat apa tugas ini",
  "aku scroll terus saat bosan",
  "aku ingin hidup lebih sehat",
  "jam 2 pagi masih scroll",
  "aku mau coba jeda 60 detik",
  "",
];

describe("detectRisk", () => {
  it.each(SHOULD_FLAG)("menandai: %s", (t) => expect(detectRisk(t)).toBe(true));
  it.each(SHOULD_NOT_FLAG)("tidak menandai: %s", (t) => expect(detectRisk(t)).toBe(false));
});

describe("normalizeForRisk", () => {
  it("menggabungkan huruf terpisah, angka pengganti huruf, dan huruf berulang", () => {
    expect(normalizeForRisk("B U N U H  D I R I")).toContain("bunuh");
    expect(normalizeForRisk("m4ti")).toBe("mati");
    expect(normalizeForRisk("matiii")).toBe("mati");
  });
  it("tidak mengubah angka biasa", () => {
    expect(normalizeForRisk("tidur 6 jam, bangun 112")).toBe("tidur 6 jam, bangun 112");
  });
});

describe("HELP", () => {
  it("memuat nomor darurat dan layanan krisis yang diverifikasi", () => {
    expect(HELP.emergency.value).toBe("112");
    expect(HELP.crisis.phone).toBe("119 ekstensi 8");
    expect(HELP.crisis.site).toBe("https://healing119.id");
    expect(HELP.verifiedOn).toMatch(/2026/);
  });
});
