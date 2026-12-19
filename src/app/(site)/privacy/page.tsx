import type { Metadata } from "next";
import { HelpNumbers } from "@/components/SafetyCard";
import { HELP } from "@/lib/safety";
import { REVIEW_STATUS } from "@/lib/quests";
import { Mascot } from "@/components/Mascot";

export const metadata: Metadata = { title: "Privasi & Keselamatan" };

/** Opsional: isi NEXT_PUBLIC_CONTACT_EMAIL agar kontak pengelola tampil di halaman ini. */
const CONTACT = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "";

const SOURCES: [string, string][] = [
  ["WHO — Mental Health", "https://www.who.int/health-topics/mental-health"],
  ["WHO — Doing What Matters in Times of Stress", "https://www.who.int/publications/i/item/9789240003927"],
  ["The Learning Scientists", "https://www.learningscientists.org/"],
  ["Dunlosky dkk. — Effective Learning Techniques", "https://doi.org/10.1111/j.1539-6053.2013.01057.x"],
  ["NIMH — Mental Health Information", "https://www.nimh.nih.gov/health"],
  ["NICE — Guidance", "https://www.nice.org.uk/guidance"],
];

function Block({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-6 border-t border-line py-10 first:border-t-0 first:pt-0">
      <h2 className="text-2xl sm:text-3xl">{title}</h2>
      <div className="mt-4 space-y-3 text-ink-soft [&_strong]:text-ink">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 pb-20 pt-6">
      <header className="mb-10 flex items-center gap-5">
        <Mascot mood="calm" size={96} className="shrink-0" />
        <div>
          <h1 className="text-3xl sm:text-5xl">Privasi & Keselamatan</h1>
          <p className="mt-2 text-lg text-ink-soft">Apa yang kami simpan, apa yang tidak kami lakukan, dan ke mana kamu bisa pergi bila butuh bantuan.</p>
        </div>
      </header>

      <Block id="bantuan" title="Butuh bantuan sekarang?">
        <div className="rounded-2xl border-2 border-blush-300 bg-blush-100 p-5 text-ink">
          <HelpNumbers />
        </div>
        <p>
          Kalau kamu atau seseorang di dekatmu dalam bahaya, hubungi layanan darurat dulu. Kamu tidak perlu menunggu keadaan “cukup parah”
          untuk mencari dukungan. Informasi kontak ini terakhir diperiksa pada {HELP.verifiedOn}; bila ada perubahan, utamakan situs resmi layanan.
        </p>
        <p>Untuk kondisi di luar darurat: keluhan yang menetap, memburuk, atau mengganggu sekolah, kuliah, dan hubungan layak dibicarakan dengan psikolog, dokter, atau layanan kesehatan di dekatmu.</p>
      </Block>

      <Block title="Data yang kami simpan">
        <ul className="list-disc space-y-2 pl-5">
          <li><strong>Di perangkatmu:</strong> misi selesai, pilihan di pengenalan, pengaturan, dan catatan dari alat (mis. jurnal pemicu atau tugas yang dipecah). Semuanya tersimpan di penyimpanan browser ini.</li>
          <li><strong>Tanpa akun:</strong> tidak ada data yang dikirim ke server kami.</li>
          <li><strong>Dengan akun (opsional):</strong> hanya bila kamu masuk dan menyalakan sinkron di Profil. Progres dan jurnal punya sakelar terpisah, dan jurnal mati secara bawaan. Setiap pengguna hanya bisa mengakses barisnya sendiri (Row Level Security).</li>
          <li><strong>Kendalimu:</strong> ekspor, pulihkan, hapus satu catatan, atau hapus semuanya kapan saja dari Profil dan Journey.</li>
        </ul>
      </Block>

      <Block title="Berapa lama data disimpan, dan siapa yang bisa mengaksesnya">
        <ul className="list-disc space-y-2 pl-5">
          <li><strong>Di perangkatmu:</strong> sampai kamu menghapusnya sendiri atau membersihkan data browser.</li>
          <li><strong>Di cloud (bila kamu menyalakannya):</strong> sampai kamu menghapus data cloud atau menghapus akunmu dari Profil. Tidak ada penghapusan otomatis lain.</li>
          <li><strong>Akses:</strong> Row Level Security mencegah pengguna lain membaca barismu. Namun pengelola basis data secara teknis tetap punya akses administratif ke tabel. Karena itu sinkron jurnal mati secara bawaan dan jurnal hanya tersimpan di cloud kalau kamu menyalakannya. Data dienkripsi oleh penyedia saat dikirim dan saat disimpan, bukan enkripsi ujung ke ujung.</li>
          <li><strong>Penyedia layanan:</strong> situs dihosting di Vercel dan sinkron opsional memakai Supabase. Keduanya dapat menyimpan log teknis (misalnya alamat IP) sesuai kebijakan masing-masing.</li>
          <li><strong>Hapus akun:</strong> tombol “Hapus akun” di Profil menghapus akun email dan data cloud. Tanpa akun, tidak ada data yang perlu dihapus di server.</li>
        </ul>
        <p>
          {CONTACT ? (
            <>
              Pertanyaan soal data pribadi: <a className="font-bold text-moss-800 underline underline-offset-2" href={`mailto:${CONTACT}`}>{CONTACT}</a>.
            </>
          ) : (
            "Kontak pengelola untuk permintaan data pribadi belum dicantumkan pada instalasi ini."
          )}
        </p>
      </Block>

      <Block title="Yang tidak kami lakukan">
        <ul className="list-disc space-y-2 pl-5">
          <li>Tidak menjual data dan tidak memakai data kesehatan untuk iklan.</li>
          <li>Tidak memakai catatanmu untuk melatih model AI. Versi ini bahkan belum memiliki fitur AI.</li>
          <li>Tidak memakai streak yang menghukum, notifikasi yang membuat bersalah, atau hitung mundur palsu.</li>
          <li>Tidak mendiagnosis, menjanjikan kesembuhan, atau menilai kondisimu dari skor permainan.</li>
        </ul>
      </Block>

      <Block title="Batasan aplikasi">
        <p>
          PROJECT BLOOM adalah alat refleksi, edukasi, dan latihan kebiasaan. Ini bukan layanan diagnosis, terapi, atau darurat, dan tidak
          menggantikan psikolog atau dokter. “Brainrot” bukan istilah medis; kami menyebutnya kebiasaan digital yang terasa sulit dikendalikan.
        </p>
        <p>
          Bila catatan teksmu memuat sinyal risiko keselamatan, aplikasi menghentikan permainan dan menampilkan jalur bantuan. Pendeteksian ini
          memakai aturan sederhana dan <strong>belum ditinjau tenaga profesional</strong>, jadi jangan mengandalkannya sebagai satu-satunya pengaman.
        </p>
        <p>Usia: versi ini ditujukan untuk usia 16 tahun ke atas. Kebijakan untuk pengguna yang lebih muda belum tersedia.</p>
      </Block>

      <Block title="Status konten">
        <p><strong>{REVIEW_STATUS}.</strong> Setiap misi mencantumkan dasar metodenya: rujukan penelitian bila ada, atau penanda “praktik umum” bila belum ada. Rujukan awal yang kami pakai untuk riset:</p>
        <ul className="list-disc space-y-1 pl-5">
          {SOURCES.map(([label, href]) => (
            <li key={href}>
              <a className="font-bold text-moss-800 underline underline-offset-2" href={href} rel="noopener noreferrer" target="_blank">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </Block>
    </div>
  );
}
