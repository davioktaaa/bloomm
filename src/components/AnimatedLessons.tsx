"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";

const Lesson3D = dynamic(() => import("./Lesson3D"), { ssr: false, loading: () => <p className="p-6">Memuat model 3D…</p> });
/** Gagal memuat chunk atau membuat konteks WebGL tidak boleh menjatuhkan seluruh halaman. */
class ModelBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return <div role="alert" className="grid h-full place-content-center gap-3 p-6 text-center"><p className="text-sm text-ink-soft">Model 3D gagal dimuat. Penjelasan di bawah tetap bisa dibaca.</p><button type="button" onClick={() => window.location.reload()} className="mx-auto min-h-11 rounded-full border border-line bg-white px-5 text-sm font-extrabold">Muat ulang halaman</button></div>;
  }
}
let gl: boolean | undefined;
function hasWebGL() {
  if (gl === undefined) { const c = document.createElement("canvas").getContext("webgl2"); gl = !!c; c?.getExtension("WEBGL_lose_context")?.loseContext(); }
  return gl;
}
const noop = () => () => {};

type LessonId = "solar" | "plant" | "food" | "atom" | "tectonic" | "water" | "heart" | "volcano";
type Lesson = { id: LessonId; title: string; category: string; summary: string; stages: { label: string; title: string; body: string }[] };

const LESSONS: Lesson[] = [
  { id: "solar", category: "ANTARIKSA", title: "Jelajahi Tata Surya", summary: "Kenali Matahari dan delapan planet yang mengorbitnya. Bentuk, jarak, dan ukuran pada visualisasi ini tidak dibuat menurut skala sebenarnya.", stages: [
    { label: "Matahari", title: "Pusat Tata Surya", body: "Matahari adalah bintang yang gravitasinya menjaga planet, asteroid, dan benda lain tetap berada dalam orbit. Energinya berasal dari fusi nuklir di inti." },
    { label: "Planet dalam", title: "Dunia berbatu", body: "Merkurius, Venus, Bumi, dan Mars merupakan planet dalam. Permukaannya padat dan ukurannya lebih kecil dibandingkan raksasa gas." },
    { label: "Planet luar", title: "Raksasa Tata Surya", body: "Jupiter dan Saturnus adalah raksasa gas, sedangkan Uranus dan Neptunus digolongkan sebagai raksasa es. Semuanya memiliki sistem atmosfer dan satelit yang beragam." },
  ] },
  { id: "plant", category: "BIOLOGI", title: "Rahasia Fotosintesis", summary: "Ikuti bahan yang dibutuhkan tumbuhan dan hasil utama proses fotosintesis di dalam kloroplas.", stages: [
    { label: "Cahaya", title: "Energi dari Matahari", body: "Klorofil dan pigmen lain menyerap energi cahaya. Reaksi terang berlangsung pada membran tilakoid di kloroplas." },
    { label: "Bahan baku", title: "Air dan karbon dioksida", body: "Akar menyerap air dari tanah. Karbon dioksida masuk terutama melalui stomata pada daun." },
    { label: "Hasil", title: "Gula dan oksigen", body: "Rangkaian reaksi fotosintesis membantu membentuk senyawa gula dari karbon dioksida. Oksigen dilepaskan sebagai hasil reaksi terang." },
  ] },
  { id: "food", category: "EKOSISTEM", title: "Aliran Energi Ekosistem", summary: "Amati bagaimana energi berpindah melalui hubungan makan dan dimakan. Contoh ini merupakan rantai sederhana, bukan gambaran seluruh jaring makanan.", stages: [
    { label: "Produsen", title: "Energi masuk ke ekosistem", body: "Tumbuhan menangkap energi cahaya dan menyimpannya sebagai energi kimia melalui fotosintesis." },
    { label: "Konsumen I", title: "Herbivora memakan tumbuhan", body: "Belalang memperoleh energi dengan memakan bagian tumbuhan. Tidak semua energi yang dimakan menjadi biomassa." },
    { label: "Konsumen II", title: "Pemangsa memperoleh energi", body: "Katak dapat memangsa belalang. Energi yang tersedia cenderung berkurang pada tingkat trofik lebih tinggi." },
    { label: "Pemangsa", title: "Rantai saling terhubung", body: "Ular dan elang dapat berada pada tingkat konsumen lebih tinggi. Di alam, satu organisme biasanya terhubung dengan banyak spesies." },
  ] },
  { id: "atom", category: "KIMIA", title: "Mengenal Struktur Atom", summary: "Contoh atom karbon: 6 proton, 6 neutron, dan 6 elektron. Titik-titik biru menggambarkan awan peluang elektron, bukan lintasan. Ini tetap penyederhanaan.", stages: [
    { label: "Inti", title: "Proton dan neutron", body: "Inti atom tersusun atas proton bermuatan positif dan neutron yang tidak bermuatan listrik." },
    { label: "Elektron", title: "Awan probabilitas", body: "Elektron bermuatan negatif. Dalam mekanika kuantum, posisinya dijelaskan dengan orbital atau distribusi probabilitas, bukan orbit planet." },
    { label: "Unsur", title: "Jumlah proton menentukan unsur", body: "Nomor atom sama dengan jumlah proton di inti. Jumlah proton inilah yang membedakan satu unsur dari unsur lain." },
  ] },
  { id: "tectonic", category: "BUMI", title: "Gerak Lempeng Tektonik", summary: "Lihat bagaimana lempeng litosfer bergerak dan berinteraksi. Gerak sebenarnya sangat lambat, umumnya beberapa sentimeter per tahun.", stages: [
    { label: "Litosfer", title: "Bumi memiliki lempeng", body: "Lapisan luar Bumi yang kaku terbagi menjadi lempeng-lempeng besar dan kecil yang bergerak di atas astenosfer yang lebih mudah berubah bentuk." },
    { label: "Konvergen", title: "Lempeng saling mendekat", body: "Saat lempeng bertumbukan, salah satunya dapat menunjam ke bawah lempeng lain atau kerak dapat terangkat membentuk pegunungan." },
    { label: "Divergen", title: "Lempeng saling menjauh", body: "Magma dapat naik dan membentuk kerak baru, misalnya di punggung tengah samudra." },
  ] },
  { id: "water", category: "BUMI", title: "Siklus Air", summary: "Air terus bergerak antara permukaan Bumi, atmosfer, dan bawah permukaan melalui beberapa proses yang saling terhubung.", stages: [
    { label: "Evaporasi", title: "Air menguap", body: "Energi Matahari mendorong penguapan air dari laut, danau, sungai, serta permukaan lain. Tumbuhan juga melepas uap air melalui transpirasi." },
    { label: "Kondensasi", title: "Awan terbentuk", body: "Uap air yang naik dan mendingin dapat mengalami kondensasi menjadi tetes air atau kristal es yang membentuk awan." },
    { label: "Presipitasi", title: "Air kembali ke Bumi", body: "Air jatuh sebagai hujan, salju, atau bentuk presipitasi lain. Sebagiannya meresap ke tanah dan sebagian mengalir menuju perairan." },
  ] },
  { id: "heart", category: "BIOLOGI", title: "Perjalanan Darah", summary: "Ikuti aliran darah melalui jantung dan paru-paru. Jantung dilihat dari depan, jadi sisi kanan tubuh berada di kiri layar. Warna biru dan merah adalah kode visual, bukan warna darah di dalam tubuh.", stages: [
    { label: "Dari tubuh", title: "Darah menuju jantung kanan", body: "Darah dengan kadar oksigen lebih rendah kembali dari jaringan tubuh menuju serambi kanan, lalu ke bilik kanan." },
    { label: "Paru-paru", title: "Pertukaran gas", body: "Bilik kanan memompa darah ke paru-paru. Di kapiler paru, karbon dioksida dilepas dan oksigen masuk ke darah." },
    { label: "Ke tubuh", title: "Darah kaya oksigen dipompa", body: "Darah kembali ke serambi kiri, masuk ke bilik kiri, lalu dipompa melalui aorta untuk memasok jaringan tubuh." },
  ] },
  { id: "volcano", category: "GEOLOGI", title: "Bagaimana Gunung Api Meletus?", summary: "Penampang ilustratif ini memperlihatkan dapur magma, saluran, dan keluarnya material saat erupsi. Setiap gunung api memiliki karakter berbeda.", stages: [
    { label: "Magma", title: "Batuan cair di bawah permukaan", body: "Magma adalah material batuan cair atau sebagian cair di bawah permukaan. Komposisi, suhu, dan kandungan gasnya memengaruhi perilaku magma." },
    { label: "Tekanan", title: "Gas dan magma bergerak", body: "Ketika magma naik, tekanan menurun dan gas dapat membentuk gelembung. Kondisi ini dapat mendorong magma menuju permukaan." },
    { label: "Erupsi", title: "Material keluar", body: "Erupsi dapat mengeluarkan lava, abu, gas, dan fragmen batuan. Tingkat bahayanya bergantung pada jenis erupsi dan kondisi sekitar." },
  ] },
];

/** Putar otomatis hanya bila perangkat dan pengaturan BLOOM mengizinkan gerakan. */
const motionAllowed = () => typeof window !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches && !document.documentElement.classList.contains("no-motion");

export function AnimatedLessons() {
  const [active, setActive] = useState<LessonId>("solar");
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(motionAllowed);
  const [resetKey, setResetKey] = useState(0);
  const webgl = useSyncExternalStore(noop, hasWebGL, () => false);
  const [speed, setSpeed] = useState(1);
  const lesson = LESSONS.find((item) => item.id === active) ?? LESSONS[0];
  useEffect(() => {
    if (!playing) return;
    // Bergantung pada step dan resetKey agar tiap tahap mendapat durasi penuh.
    const timer = window.setTimeout(() => setStep((step + 1) % lesson.stages.length), 5200 / speed);
    return () => window.clearTimeout(timer);
  }, [playing, speed, lesson, step, resetKey]);
  function choose(id: LessonId) { setActive(id); setStep(0); setPlaying(motionAllowed()); }
  const current = lesson.stages[step];
  return <section className="mx-auto max-w-6xl space-y-6" aria-labelledby="animated-lessons-title">
    <header className="max-w-3xl"><p className="text-xs font-extrabold tracking-[.18em] text-moss-700">BLOOM · LABORATORIUM VISUAL</p><h2 id="animated-lessons-title" className="mt-2 text-3xl sm:text-4xl">Belajar dengan melihat prosesnya.</h2><p className="mt-3 text-ink-soft">Jelajahi model bergerak, putar ulang tahapan, dan pahami konsep melalui penjelasan singkat. Pilih topik untuk memulai.</p></header>
    <nav className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Pilih materi animasi">{LESSONS.map((item) => <button key={item.id} type="button" onClick={() => choose(item.id)} aria-pressed={active === item.id} className={`min-h-16 rounded-2xl border px-3 py-3 text-left transition ${active === item.id ? "border-moss-700 bg-moss-50 shadow-soft" : "border-line bg-paper hover:border-moss-400"}`}><span className="block text-[10px] font-extrabold tracking-widest text-moss-700">{item.category}</span><span className="mt-1 block text-sm font-extrabold">{item.title}</span></button>)}</nav>
    <article className="overflow-hidden rounded-[2rem] border border-line bg-paper shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-7"><div><p className="text-[10px] font-extrabold tracking-[.18em] text-moss-700">MODEL INTERAKTIF · {lesson.category}</p><h3 className="mt-1 text-xl font-extrabold sm:text-2xl">{lesson.title}</h3></div><div className="flex flex-wrap items-center gap-2"><label className="flex items-center gap-2 text-xs font-bold text-ink-soft">Kecepatan<select value={speed} onChange={(event) => setSpeed(Number(event.target.value))} className="min-h-10 rounded-full border border-line bg-white px-3 text-ink"><option value={0.6}>0,6×</option><option value={1}>1×</option><option value={1.5}>1,5×</option></select></label><button type="button" onClick={() => setPlaying((value) => !value)} aria-pressed={playing} className="min-h-10 rounded-full bg-moss-700 px-4 text-sm font-extrabold text-white">{playing ? "Jeda" : "Putar"}</button><button type="button" onClick={() => { setStep(0); setSpeed(1); setPlaying(motionAllowed()); setResetKey((k) => k + 1); }} className="min-h-10 rounded-full border border-line px-4 text-sm font-extrabold">Ulangi</button></div></div>
      {webgl ? <div className="h-[22rem] touch-none bg-cream sm:h-[30rem]" role="group" aria-label={`Model 3D ${lesson.title}, tahap ${current.label}`}><ModelBoundary key={`${active}-${resetKey}`}><Lesson3D id={active} step={step} playing={playing} speed={speed} /></ModelBoundary></div> : <>
      <div className={`bloom-visual bloom-${active} ${playing ? "visual-playing" : "visual-paused"}`} role="img" aria-label={`Visualisasi ${lesson.title}, tahap ${current.label}`}>
        {active === "solar" && <div className="space-3d"><div className="sun-3d"><span /></div>{Array.from({ length: 8 }, (_, i) => <div key={i} className={`planet-orbit orbit3d-${i + 1}`}><i className={`planet planet-${i + 1}`} /></div>)}</div>}
        {active === "plant" && <div className="photosynthesis-scene"><div className="ps-sun">☀<small>Cahaya</small></div><div className="ps-cloud">CO₂<small>Karbon dioksida</small></div><div className="ps-water">H₂O<small>Air dari akar</small></div><div className="ps-plant"><span className="ps-leaf left"/><span className="ps-leaf right"/><span className="ps-trunk"/><span className="ps-roots"/></div><div className="ps-oxygen">O₂<small>Oksigen</small></div><div className="ps-glucose">C₆H₁₂O₆<small>Glukosa</small></div></div>}
        {active === "food" && <div className="food-web-scene">{[{ e: "🌿", n: "Tumbuhan" }, { e: "🦗", n: "Belalang" }, { e: "🐸", n: "Katak" }, { e: "🐍", n: "Ular" }, { e: "🦅", n: "Elang" }].map((x, i) => <div className="food-web-node" key={x.n}><span>{x.e}</span><b>{x.n}</b>{i < 4 && <i>→</i>}</div>)}</div>}
        {active === "atom" && <div className="atom-3d"><div className="atom-nucleus"><i/><i/><i/><i/></div>{[0, 1, 2].map((n) => <div key={n} className={`electron-shell shell-${n + 1}`}><i className="electron-dot"/></div>)}</div>}
        {active === "tectonic" && <div className="tectonic-scene"><div className="earth-cut"><div className="earth-mantle"/><div className="tectonic-plate plate-left"/><div className="tectonic-plate plate-right"/><div className="magma-rise"/></div><span className="tectonic-label label-left">Lempeng</span><span className="tectonic-label label-right">Lempeng</span></div>}
        {active === "water" && <div className="water-cycle-scene"><div className="water-sun">☀</div><div className="water-cloud">☁</div><div className="water-mountain">▲</div><div className="water-sea"/><span className="water-arrow evaporate">↑ Penguapan</span><span className="water-arrow rain">↓ Hujan</span><span className="water-arrow flow">↘ Aliran</span></div>}
        {active === "heart" && <div className="heart-scene"><div className="heart-organ">♥</div><div className="blood-path path-blue">Darah menuju paru-paru</div><div className="blood-path path-red">Darah menuju tubuh</div><div className="lung lung-left">Paru</div><div className="lung lung-right">Paru</div></div>}
        {active === "volcano" && <div className="volcano-scene"><div className="volcano-mountain"><div className="volcano-crater"/><div className="volcano-lava"/><div className="volcano-plume">☁</div></div><div className="volcano-label">Ruang magma</div></div>}
      </div>
      </>}
      {webgl && <p className="px-5 pt-3 text-xs text-ink-soft">Seret untuk memutar, cubit atau gulir untuk zoom.</p>}
      <div className="space-y-5 p-5 sm:p-7"><p className="max-w-3xl text-sm leading-relaxed text-ink-soft">{lesson.summary}</p><div className="flex flex-wrap gap-2" aria-label="Tahapan materi">{lesson.stages.map((stage, index) => <button type="button" key={stage.label} onClick={() => { setStep(index); setPlaying(false); }} aria-pressed={step === index} className={`rounded-full px-4 py-2 text-sm font-extrabold transition ${step === index ? "bg-moss-700 text-white" : "bg-cream text-ink-soft hover:bg-moss-100"}`}>{index + 1}. {stage.label}</button>)}</div><div className="rounded-2xl bg-cream p-5" aria-live="polite"><div className="flex items-center justify-between gap-3"><p className="text-[10px] font-extrabold tracking-[.18em] text-moss-700">TAHAP {step + 1} DARI {lesson.stages.length}</p><span className="text-xs font-bold text-ink-soft">{Math.round(((step + 1) / lesson.stages.length) * 100)}%</span></div><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-moss-100"><div className="h-full rounded-full bg-moss-700 transition-all" style={{ width: `${((step + 1) / lesson.stages.length) * 100}%` }}/></div><h4 className="mt-4 text-xl font-extrabold">{current.title}</h4><p className="mt-2 leading-relaxed text-ink-soft">{current.body}</p><div className="mt-5 flex justify-between gap-3"><button type="button" onClick={() => { setStep((step - 1 + lesson.stages.length) % lesson.stages.length); setPlaying(false); }} className="min-h-11 rounded-full border border-line bg-white px-5 text-sm font-extrabold">← Sebelumnya</button><button type="button" onClick={() => { setStep((step + 1) % lesson.stages.length); setPlaying(false); }} className="min-h-11 rounded-full bg-moss-700 px-5 text-sm font-extrabold text-white">Berikutnya →</button></div></div><p className="text-xs leading-relaxed text-ink-soft">Visualisasi konseptual untuk pembelajaran. Bentuk, gerak, dan ukuran disederhanakan; gunakan penjelasan teks sebagai acuan konsep.</p></div>
    </article>
  </section>;
}
