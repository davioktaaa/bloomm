import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui";
import { Mascot } from "@/components/Mascot";
import { WorldBadge, WorldScene } from "@/components/WorldArt";
import { WORLDS } from "@/lib/quests";
import { Icon } from "@/components/Icon";

const PRINCIPLES = [
  {
    title: "Imut di luar",
    body: "Dunia yang hangat, karakter yang ekspresif, dan cerita kecil yang membuatmu ingin kembali karena senang, bukan karena terpaksa.",
  },
  {
    title: "Berbasis metode di dalam",
    body: "Setiap misi merujuk pada metode perilaku yang dikenal, dengan sumber yang bisa kamu baca. Konten kesehatan ditandai jujur sebagai draf sampai ditinjau ahli.",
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

export const metadata: Metadata = {
  title: "Jelajah Indonesia — Mulai dari langkah kecil",
  description: "Jelajahi dunia kebiasaan, fokus, pengetahuan, dan alam bersama PROJECT BLOOM.",
  openGraph: { title: "PROJECT BLOOM — Jelajah Indonesia", description: "Petualangan hangat untuk belajar dan bertumbuh.", type: "website" },
};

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
            kebiasaan digital, fokus, tidur, cara belajar, dan arah hidup, lalu melihat duniamu tumbuh. Tanpa tekanan, tanpa menghakimi.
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
        <h2 className="max-w-xl text-3xl sm:text-4xl">Lima dunia, satu langkah kecil pada satu waktu.</h2>
        <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {WORLDS.map((w) => (
            <article key={w.id}>
              <WorldScene world={w.id} growth={4} className={`aspect-[5/2] rounded-3xl border-2 ${w.ui.border}`} />
              <div className="mt-4 flex items-center gap-3">
                <WorldBadge world={w.id} size={44} />
                <h3 className="text-2xl">{w.name}</h3>
              </div>
              <p className="mt-2 text-ink-soft">{w.tagline}</p>
              <p className="mt-1 text-sm text-ink-soft">Modul {w.module}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 py-14">
        <div className="overflow-hidden rounded-[2rem] border border-sky-300 bg-gradient-to-br from-sky-50 via-paper to-moss-50 p-7 sm:p-10">
          <div className="grid items-center gap-6 md:grid-cols-[1fr_auto]">
            <div className="max-w-2xl">
              <p className="text-sm font-extrabold uppercase tracking-[.16em] text-sky-700">Ruang eksplorasi baru</p>
              <h2 className="mt-2 text-3xl sm:text-4xl">Jelajah Keajaiban</h2>
              <p className="mt-3 text-ink-soft">Kenali hewan, tumbuhan, bumi, antariksa, dan sains lewat kartu fakta, kuis pengetahuan, teka-teki alam, serta permainan menyusun rantai makanan.</p>
            </div>
            <div className="flex items-center gap-3 text-5xl" aria-hidden="true"><span>🦋</span><span>🌿</span><span>🌍</span></div>
          </div>
        </div>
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
