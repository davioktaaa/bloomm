import { HELP } from "@/lib/safety";
import { Icon } from "./Icon";

export function HelpNumbers() {
  return (
    <ul className="space-y-3">
      <li className="flex gap-3">
        <Icon name="help" className="mt-1 shrink-0 text-blush-700" />
        <span>
          <strong>Bahaya sekarang:</strong> telepon{" "}
          <a className="font-bold underline underline-offset-2" href="tel:112">
            {HELP.emergency.value}
          </a>{" "}
          ({HELP.emergency.label.toLowerCase()}). Jika 112 belum tersedia di wilayahmu, hubungi layanan darurat setempat atau layanan medis 119.
        </span>
      </li>
      <li className="flex gap-3">
        <Icon name="help" className="mt-1 shrink-0 text-blush-700" />
        <span>
          <strong>Ingin bicara dengan seseorang:</strong> telepon{" "}
          <a className="font-bold underline underline-offset-2" href="tel:119">
            {HELP.crisis.phone}
          </a>{" "}
          atau buka{" "}
          <a className="font-bold underline underline-offset-2" href={HELP.crisis.site} rel="noopener noreferrer" target="_blank">
            healing119.id
          </a>
          . Layanan kesehatan jiwa Kemenkes, gratis.
        </span>
      </li>
    </ul>
  );
}

/** Ditampilkan saat teks pengguna memuat sinyal risiko. Gamifikasi dihentikan. */
export function SafetyCard({ onContinue }: { onContinue?: () => void }) {
  return (
    <section role="alert" className="rounded-3xl border-2 border-blush-300 bg-blush-100 p-6 sm:p-8">
      <h2 className="text-2xl">Terima kasih sudah menuliskannya</h2>
      <p className="mt-3">
        Yang kamu tulis terdengar berat. Kamu tidak harus menghadapinya sendirian, dan aktivitas ini bisa menunggu.
        Tidak ada poin atau hadiah untuk catatan ini.
      </p>
      <div className="my-5 rounded-2xl bg-paper p-5">
        <HelpNumbers />
      </div>
      <p className="text-[0.97rem]">
        Kalau memungkinkan, hubungi juga seseorang yang kamu percaya sekarang: keluarga, teman, atau tenaga profesional.
        Teks yang memicu pemeriksaan ini tidak disimpan oleh alat ini. Pemeriksaan kata kunci bisa keliru dan tidak dapat menilai seluruh konteks atau mendeteksi semua keadaan darurat.
      </p>
      {onContinue && (
        <button
          type="button"
          onClick={onContinue}
          className="mt-5 inline-flex min-h-12 items-center rounded-full border-2 border-blush-700/40 bg-paper px-6 font-bold text-blush-700 hover:border-blush-700"
        >
          Aku mau lanjut nanti saja
        </button>
      )}
    </section>
  );
}
