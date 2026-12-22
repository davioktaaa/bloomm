export default function AppLoading() {
  return <main aria-busy="true" aria-label="Memuat halaman" className="mx-auto max-w-6xl animate-pulse px-5 py-8"><div className="h-4 w-28 rounded-full bg-moss-100"/><div className="mt-5 h-10 max-w-sm rounded-xl bg-moss-100"/><div className="mt-3 h-4 max-w-xl rounded bg-moss-100"/><div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <div key={i} className="h-40 rounded-3xl border border-line bg-white/70"/>)}</div><span className="sr-only">Memuat konten…</span></main>;
}
