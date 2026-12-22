import Link from "next/link";

export default function NotFound() {
  return <main id="main" className="grid min-h-[70vh] place-content-center px-5 text-center"><p className="font-bold tracking-[.2em] text-moss-700">404 · TERSESAT?</p><h1 className="mt-3 text-4xl">Dunia ini belum ditemukan</h1><p className="mt-3 text-ink-soft">Mungkin alamatnya berubah atau halamannya sudah tidak tersedia.</p><div className="mt-7 flex flex-wrap justify-center gap-3"><Link className="rounded-full bg-moss-700 px-6 py-3 font-bold text-white" href="/">Kembali ke beranda</Link><Link className="rounded-full border border-line px-6 py-3 font-bold" href="/home">Ke beranda Bloom</Link></div></main>;
}
