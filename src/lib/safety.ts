/**
 * Detektor sinyal risiko berbasis pola sederhana (bukan alat diagnosis atau deteksi darurat).
 * Hasil "review" berarti teks tidak boleh disimpan otomatis dan perlu ditampilkan
 * jalur bantuan yang empatik. Pola ini tidak dapat menangkap semua konteks/risiko.
 */
const PATTERNS: RegExp[] = [
  /\bbunuh\s*diri\b/i, /\b(me)?ngakhiri\s+hidup/i, /\bakhiri\s+hidup/i,
  /\b(ingin|pengen|pengin|pingin|mau)\s+mati\b(?!\s+(lampu|listrik|gaya|rasa|suri|total))/i,
  /\bmenyakiti\s+diri/i, /\bmelukai\s+diri/i, /\bnyakitin\s+diri/i,
  /\b(tidak|nggak|gak|ga|enggak|g)\s*(ingin|mau|pengen|pengin|pingin)\s+(hidup|idup)\b/i,
  /\bmending\s+(aku\s+|gue\s+|gw\s+)?mati\b(?!\s+(lampu|listrik))/i,
  /\bself[\s-]?harm\b/i, /\bsuicid/i, /\bkill\s+myself\b/i,
  /\bend\s+my\s+life\b/i, /\bwant\s+to\s+die\b/i, /\bbetter\s+off\s+dead\b/i,
];
export type SafetyResult = { status: "clear" } | { status: "review"; reason: "possible-risk-language" };
export function checkTextSafety(texts: readonly string[]): SafetyResult {
  const normalized = texts.join(" ").toLowerCase().normalize("NFKC");
  return PATTERNS.some((pattern) => pattern.test(normalized))
    ? { status: "review", reason: "possible-risk-language" }
    : { status: "clear" };
}
/** Backward-compatible helper for existing unit tests and call sites. */
export function detectRisk(text: string): boolean {
  return checkTextSafety([text]).status === "review";
}
/** Kontak berikut harus diverifikasi ulang oleh pemilik produk sebelum rilis. */
export const HELP = {
  verifiedOn: "21 Desember 2026",
  emergency: { label: "Darurat umum (sesuai cakupan daerah)", value: "112" },
  crisis: { label: "Healing119 (Kemenkes)", phone: "119 ekstensi 8", site: "https://healing119.id" },
} as const;
