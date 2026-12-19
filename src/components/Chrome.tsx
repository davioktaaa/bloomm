import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./Icon";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className="grid size-9 place-items-center rounded-full bg-moss-700 text-white">
        <Icon name="leaf" size={20} />
      </span>
      <span className="font-display text-xl font-bold leading-none tracking-tight">
        Bloom
        <span className="block text-[0.62rem] font-sans font-bold uppercase tracking-[0.18em] text-ink-soft">Project</span>
      </span>
    </span>
  );
}

export function Disclaimer({ className = "" }: { className?: string }) {
  return (
    <p className={`text-sm leading-relaxed text-ink-soft ${className}`}>
      PROJECT BLOOM bukan layanan diagnosis, terapi, atau darurat, dan tidak menggantikan psikolog atau dokter. Kalau
      keluhanmu menetap, memburuk, atau mengganggu aktivitas, bicaralah dengan tenaga profesional.{" "}
      <Link href="/privacy#bantuan" className="font-bold text-moss-800 underline underline-offset-2">
        Butuh bantuan sekarang?
      </Link>
    </p>
  );
}

/** Pembungkus halaman publik: landing, privasi, login. */
export function SiteFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-5">
        <Link href="/" aria-label="PROJECT BLOOM, ke beranda">
          <Logo />
        </Link>
        <nav aria-label="Navigasi utama" className="flex items-center gap-1 text-base font-bold">
          <Link href="/privacy" className="rounded-full px-4 py-2 text-moss-800 hover:bg-moss-100">
            Privasi & Keselamatan
          </Link>
        </nav>
      </header>
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <footer className="mx-auto w-full max-w-5xl border-t border-line px-5 py-8">
        <Disclaimer className="max-w-2xl" />
        <p className="mt-4 text-sm text-ink-soft">Versi awal (MVP). Konten belum ditinjau psikolog atau klinisi.</p>
      </footer>
    </div>
  );
}
