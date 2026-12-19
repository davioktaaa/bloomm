import { ButtonLink } from "@/components/ui";
import { Mascot } from "@/components/Mascot";
import { WorldBadge, WorldScene } from "@/components/WorldArt";
import { Icon } from "@/components/Icon";

const PRINCIPLES = [
  {
    title: "Imut di luar",
    body: "Dunia yang hangat, karakter yang ekspresif, dan cerita kecil yang membuatmu ingin kembali karena senang, bukan karena terpaksa.",
  },
  {
    title: "Berbasis metode di dalam",
    body: "Setiap misi menyebut dasar metodenya: rujukan penelitian bila ada, atau ditandai sebagai praktik umum bila belum ada. Konten kesehatan ditandai jujur sebagai draf sampai ditinjau ahli.",
  },
  {
    title: "Hasilnya di dunia nyata",
    body: "Kemajuan dilihat dari hal yang kamu lakukan di luar layar, bukan lamanya kamu berada di sini. Banyak misi bisa dijalankan tanpa membuka aplikasi.",
  },
];

const PROMISES = [
  "Tidak ada streak yang menghukum. Melewatkan hari tidak menghapus apa pun.",
  "Tidak ada notifikasi yang bikin merasa bersalah. Aplikasi ini bahkan belum mengirim notifikasi.",
  "Tidak ada hitung mundur palsu, FOMO, atau feed tanpa ujung.",
  "Semua pertanyaan bisa dilewati. Ada pilihan “belum tahu” dan “tidak ingin menjawab”.",
  "Datamu tersimpan di perangkatmu. Akun hanya opsional, dan kamu bisa ekspor atau hapus kapan saja.",
  "Animasi dan gamifikasi bisa dimatikan dari Profil.",
];

export default function LandingPage() {
  return (
    <>
      <section className="mx-auto grid max-w-5xl items-center gap-10 px-5 pb-16 pt-6 md:grid-cols-[1.1fr_1fr] md:gap-14 md:pb-24 md:pt-12">
        <div>
          <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-moss-100 px-4 py-1.5 text-sm font-bold text-moss-800">
            <Icon name="leaf" size={16} /> Versi awal, gratis dicoba tanpa akun
          </p>
          <h1 className="text-[2.6rem] leading-[1.05] sm:text-6xl">
            Mulai dari langkah kecil.{" "}
            <span className="text-moss-700">Dunia kecilmu ikut tumbuh.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-ink-soft">
            PROJECT BLOOM mengubah kebiasaan sehat jadi petualangan yang hangat. Kamu menjalankan misi nyata untuk
            kebiasaan digital dan fokus, lalu melihat duniamu tumbuh. Tanpa tekanan, tanpa menghakimi.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <ButtonLink href="/onboarding" trailing="arrow">
              Mulai petualangan
            </ButtonLink>
            <ButtonLink href="/privacy" variant="secondary">
              Batasan & privasi
            </ButtonLink>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-md">
          <WorldScene world="brain" growth={7} className="aspect-[5/4] rounded-[2rem] border-2 border-moss-300 shadow-lift" />
          <div className="absolute -bottom-6 left-4 sm:-left-4">
            <Mascot mood="cheer" size={150} label="Kuncup, maskot PROJECT BLOOM" />
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-paper">
        <div className="mx-auto grid max-w-5xl gap-10 px-5 py-16 md:grid-cols-[1fr_1.6fr]">
          <h2 className="text-3xl sm:text-4xl">Lembut dipakai, serius dirancang.</h2>
          <ol className="divide-y divide-line">
            {PRINCIPLES.map((p, i) => (
              <li key={p.title} className="flex gap-5 py-5 first:pt-0 last:pb-0">
                <span className="font-display text-3xl font-bold text-moss-300" aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-xl">{p.title}</h3>
                  <p className="mt-1 text-ink-soft">{p.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 py-16 md:py-24">
        <h2 className="max-w-xl text-3xl sm:text-4xl">Dua dunia pertama sudah bisa dijelajahi.</h2>
        <div className="mt-10 grid gap-8 md:grid-cols-2">
          <article>
            <WorldScene world="brain" growth={4} className="aspect-[5/2] rounded-3xl border-2 border-moss-300" />
            <div className="mt-4 flex items-center gap-3">
              <WorldBadge world="brain" size={44} />
              <h3 className="text-2xl">Brain Forest</h3>
            </div>
            <p className="mt-2 text-ink-soft">
              Kenali pemicu scroll, latih jeda sebelum membuka aplikasi, dan ganti dengan misi offline yang nyata.
              Hutanmu tumbuh setiap kali kamu mencoba.
            </p>
          </article>
          <article>
            <WorldScene world="focus" growth={5} className="aspect-[5/2] rounded-3xl border-2 border-sun-300" />
            <div className="mt-4 flex items-center gap-3">
              <WorldBadge world="focus" size={44} />
              <h3 className="text-2xl">Focus Kingdom</h3>
            </div>
            <p className="mt-2 text-ink-soft">
              Pecah tugas jadi langkah pertama, atur lingkungan, dan fokus dengan timer yang fleksibel. Berhenti kapan
              pun tanpa hukuman.
            </p>
          </article>
        </div>
        <p className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-ink-soft">
          <span className="font-bold text-ink">Dalam perjalanan:</span>
          {(["dream", "academy", "compass"] as const).map((w, i) => (
            <span key={w} className="inline-flex items-center gap-2">
              <WorldBadge world={w} size={28} />
              {["Dreamland (tidur)", "Knowledge Academy (belajar)", "Life Compass Island (arah hidup)"][i]}
            </span>
          ))}
        </p>
      </section>

      <section className="bg-moss-50">
        <div className="mx-auto grid max-w-5xl gap-10 px-5 py-16 md:grid-cols-2">
          <div>
            <h2 className="text-3xl sm:text-4xl">Janji kami</h2>
            <ul className="mt-6 space-y-3">
              {PROMISES.map((p) => (
                <li key={p} className="flex gap-3">
                  <Icon name="check" className="mt-1 shrink-0 text-moss-700" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
          <div id="batasan">
            <h2 className="text-3xl sm:text-4xl">Yang bukan kami</h2>
            <p className="mt-6 text-ink-soft">
              PROJECT BLOOM membantu refleksi, edukasi, dan latihan kebiasaan. Ini bukan diagnosis, bukan terapi, dan
              tidak menjanjikan kesembuhan. “Brainrot” bukan istilah medis, jadi kami menyebutnya kebiasaan digital yang
              terasa sulit dikendalikan.
            </p>
            <p className="mt-4 text-ink-soft">
              Kalau keluhanmu menetap atau mengganggu hidupmu, tenaga profesional adalah langkah yang tepat. Kami
              menyediakan jalur bantuan di halaman{" "}
              <a className="font-bold text-moss-800 underline underline-offset-2" href="/privacy#bantuan">
                Privasi & Keselamatan
              </a>
              .
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 py-16 text-center md:py-24">
        <div className="mx-auto grid size-fit place-items-center">
          <Mascot mood="happy" size={120} />
        </div>
        <h2 className="mx-auto mt-4 max-w-xl text-3xl sm:text-4xl">Satu misi kecil dulu, ya?</h2>
        <p className="mx-auto mt-3 max-w-md text-ink-soft">Pengenalannya sekitar dua menit dan bisa dilewati kapan saja.</p>
        <div className="mt-6">
          <ButtonLink href="/onboarding" trailing="arrow">
            Mulai petualangan
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
