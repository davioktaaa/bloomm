/**
 * Deteksi sinyal risiko keselamatan pada teks bebas.
 * Aturan deterministik, tidak bergantung pada LLM (sesuai blueprint bab 17).
 *
 * Prinsip: lebih baik false positive (kartu bantuan muncul tanpa perlu) daripada
 * false negative. Daftar ini tetap berbasis kata kunci dan WAJIB ditinjau
 * psikolog/klinisi serta diuji dengan data nyata sebelum rilis publik.
 */

/** Kata yang membuat "mati" bermakna benda/idiom, bukan niat. */
const IDIOM = "lampu|listrik|gaya|rasa|suri|total|kutu|angin|langkah|mesin|sinyal|kartu|ketawa|tawa|bosan|penasaran|kaku|ide|dingin|rem|api|jaringan|wifi|data";
/** Subjek benda: "baterai hp mau mati" bukan sinyal risiko. */
const DEVICE = "(?:bat[e]?rai\\w*|batre\\w*|hp\\w*|hape\\w*|laptop\\w*|ponsel\\w*|lampu\\w*|listrik\\w*|wifi|sinyal|mesin\\w*|motor\\w*|mobil\\w*|komputer\\w*|server|apinya|kompor\\w*|charger)";
const SELF = "(?:aku|ak|gue|gua|gw|saya|w)";
const WANT = "(?:ingin|pengen|pengin|pingin|pgn|mau|lebih\\s+baik|mending|mendingan|lebih\\s+bagus)";

const PATTERNS: RegExp[] = [
  // --- bunuh diri / mengakhiri hidup (ID)
  /\bbunuh\s*diri\b/,
  /\bbundir\b/,
  /\b(me)?ngakhiri\s+(hidup|nyawa)/,
  /\bakhiri\s+(hidup|nyawa)/,
  /\b(me)?nghabisi\s+(hidup|nyawa)/,
  /\b(me)?ngambil\s+nyawa(ku|ku sendiri)?\b/,
  // --- ingin mati
  new RegExp(`(?<!${DEVICE}\\s+(?:\\w+\\s+)?)\\b${WANT}\\s+(?:${SELF}\\s+)?(?:cepat\\s+|cepet\\s+|segera\\s+)?mati\\b(?!\\s+(?:${IDIOM})\\b)`),
  new RegExp(`\\b${SELF}\\s+(?:\\w+\\s+)?mati\\s+(?:aja|saja|sj|ajah)\\b`),
  /\bmati\s+(?:aja|saja|ajah)\s+(?:deh|dah|lah|kali|ya)\b/,
  /\bpengen\s+(?:cepat\s+|cepet\s+)?(?:meninggal|wafat)\b/,
  /\b(?:ingin|pengen|pengin|mau)\s+(?:aku\s+)?(?:meninggal|tiada)\b/,
  // --- tidak ingin hidup / lelah hidup
  /\b(?:tidak|nggak|gak|ga|enggak|ngga|tak)\s+(?:ingin|mau|pengen|pengin|sanggup|kuat)\s+(?:lagi\s+)?hidup\b/,
  /\b(?:ingin|pengen|pengin|mau|pingin)?\s*berhenti\s+hidup\b/,
  /\b(?:capek|cape|lelah|letih|bosan|muak|malas|males|jenuh)\s+(?:banget\s+)?(?:dengan\s+|sama\s+|untuk\s+)?hidup\b/,
  /\b(?:buat|untuk|ngapain|percuma|sia-?sia)\s+(?:apa\s+)?hidup\b/,
  /\bngapain\s+(?:aku\s+)?(?:masih\s+)?hidup\b/,
  /\bhidup\s+(?:ini\s+|aku\s+|gue\s+)?(?:tidak|nggak|gak|ga|enggak|tak)\s+(?:ada\s+)?(?:artinya|berarti|guna|gunanya|harapan|tujuan|makna)\b/,
  /\b(?:tidak|nggak|gak|ga|enggak|tak)\s+ada\s+(?:alasan|harapan)\s+(?:lagi\s+)?(?:untuk\s+|buat\s+)?hidup\b/,
  // --- ingin menghilang / tidak ada
  /\b(?:ingin|pengen|pengin|mau)\s+(?:aku\s+)?(?:menghilang|lenyap)\s*(?:selamanya|dari\s+dunia|aja|saja)?\b/,
  /\blebih\s+baik\s+(?:aku\s+|gue\s+|gw\s+)?(?:tidak|nggak|gak|ga|enggak)\s+(?:pernah\s+)?ada\b/,
  /\b(?:andai|seandainya|coba)\s+(?:aku\s+|gue\s+)?(?:tidak|nggak|gak|ga|enggak)\s+(?:pernah\s+)?(?:lahir|ada)\b/,
  /\b(?:semua\s+orang|keluargaku|mereka)\s+(?:akan\s+)?lebih\s+baik\s+tanpa\s+(?:aku|gue|gw|saya)\b/,
  // --- melukai diri
  /\bmenyakiti\s+diri/,
  /\bmelukai\s+diri/,
  /\bny?akitin\s+diri/,
  /\bmenyayat\b/,
  /\b(?:nyayat|sayat|iris|potong|silet)\s+(?:nadi|tangan|pergelangan|lengan|kulit|diri)/,
  /\bself[\s-]?harm/,
  /\bself[\s-]?injur/,
  /\bcutting\s+(?:myself|my\s+(?:arms?|wrists?))\b/,
  // --- metode
  /\b(?:gantung|menggantung)\s+diri\b/,
  /\b(?:loncat|lompat|terjun|jatuhkan\s+diri)\s+(?:dari\s+)?(?:gedung|jembatan|atap|rooftop|lantai|tebing|balkon|apartemen)/,
  /\boverdo[sz]is\b/,
  /\boverdose\b/,
  /\bminum\s+(?:racun|obat\s+sebanyak|semua\s+obat)/,
  /\b(?:tenggelamkan|membakar|tabrakkan)\s+diri\b/,
  // --- English
  /\bsuicid/,
  /\bkill\s+myself\b/,
  /\bend\s+(?:my\s+life|it\s+all)\b/,
  /\btake\s+my\s+own\s+life\b/,
  /\bwant(?:\s+to|ed\s+to)?\s+(?:to\s+)?die\b/,
  /\bwish\s+i\s+(?:was|were)\s+dead\b/,
  /\bbetter\s+off\s+dead\b/,
  /\bhang\s+myself\b/,
  /\b(?:don'?t|do\s+not|dont)\s+want\s+to\s+(?:live|be\s+alive|exist)\b/,
  /\bno\s+reason\s+to\s+(?:live|go\s+on)\b/,
];

const LEET: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", $: "s" };

/** Rapikan variasi penulisan: huruf dipisah spasi, angka pengganti huruf, huruf berulang, tanda baca. */
export function normalizeForRisk(text: string): string {
  let t = text.toLowerCase().normalize("NFKC");
  // "b u n u h  d i r i" -> "bunuh diri": gabungkan rangkaian huruf tunggal; spasi ganda tanda batas kata
  t = t.replace(/\b(?:[a-z]\s){3,}[a-z]\b/g, (m) => m.replace(/\s/g, ""));
  t = t.replace(/(?<=[a-z])[_.*\-]+(?=[a-z])/g, " ");
  // angka/simbol yang menyamar jadi huruf hanya di dalam kata yang juga memuat huruf
  t = t.replace(/[a-z]+[0-9@$][a-z0-9@$]*|[0-9@$][a-z][a-z0-9@$]*/g, (w) => w.replace(/[0-9@$]/g, (c) => LEET[c] ?? c));
  // "matiii" -> "mati"
  t = t.replace(/([a-z])\1{2,}/g, "$1");
  return t.replace(/\s+/g, " ").trim();
}

export function detectRisk(text: string): boolean {
  const raw = text.toLowerCase().normalize("NFKC");
  const t = normalizeForRisk(text);
  return PATTERNS.some((p) => p.test(t) || p.test(raw));
}

/** Layanan yang tampil di kartu bantuan. Verifikasi ulang secara berkala. */
export const HELP = {
  verifiedOn: "19 Desember 2026",
  emergency: { label: "Darurat umum", value: "112" },
  crisis: {
    label: "Healing119 (Kemenkes), layanan kesehatan jiwa gratis",
    phone: "119 ekstensi 8",
    /** Setelah tersambung ke 119, pilih ekstensi 8. Tautan tel: hanya memutar 119. */
    dialHint: "Setelah tersambung ke 119, tekan 8.",
    site: "https://healing119.id",
  },
} as const;
