"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useBloom } from "@/lib/store";
import { Icon, type IconName } from "./Icon";
import { Logo, Disclaimer } from "./Chrome";
import { Mascot } from "./Mascot";

const NAV: { href: string; label: string; icon: IconName }[] = [
  { href: "/home", label: "Beranda", icon: "home" },
  { href: "/worlds", label: "Dunia", icon: "map" },
  { href: "/quests", label: "Misi", icon: "list" },
  { href: "/wonder", label: "Jelajah", icon: "leaf" },
  { href: "/arcade", label: "Permainan", icon: "game" },
  { href: "/journey", label: "Perjalanan", icon: "route" },
  { href: "/profile", label: "Profil", icon: "user" },
];

function Loading() {
  return (
    <div role="status" className="grid min-h-dvh place-items-center">
      <div className="text-center">
        <Mascot mood="calm" size={110} />
        <p className="mt-2 text-ink-soft">Menyiapkan duniamu…</p>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { state, ready } = useBloom();
  const router = useRouter();
  const pathname = usePathname();
  const onboarded = state.profile.onboarded;

  useEffect(() => {
    if (ready && !onboarded) router.replace("/onboarding");
  }, [ready, onboarded, router]);

  if (!ready || !onboarded) return <Loading />;

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="min-h-dvh pb-24 lg:pb-0">
      <header className="border-b border-line bg-cream/90 backdrop-blur-sm lg:sticky lg:top-0 lg:z-30">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-3 py-3 sm:px-5">
          <Link href="/home" aria-label="BLOOM, ke Beranda">
            <Logo />
          </Link>
          <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                aria-current={isActive(n.href) ? "page" : undefined}
                className={`rounded-full px-4 py-2 font-bold ${
                  isActive(n.href) ? "bg-moss-100 text-moss-800 underline decoration-2 underline-offset-8" : "text-ink-soft hover:bg-moss-50"
                }`}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <Link
            href="/privacy#bantuan"
            className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 font-bold text-blush-700 hover:bg-blush-100"
          >
            <Icon name="help" size={20} />
            <span className="text-sm sm:text-base">Butuh bantuan?</span>
          </Link>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-5xl px-5 py-8 outline-none md:py-12">
        {children}
      </main>

      <footer className="mx-auto max-w-5xl px-5 pb-10">
        <Disclaimer className="max-w-2xl border-t border-line pt-6" />
      </footer>

      <nav
        aria-label="Navigasi utama"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm lg:hidden"
      >
        <ul className="mx-auto flex max-w-xl justify-between px-1 sm:px-2">
          {NAV.map((n) => {
            const active = isActive(n.href);
            return (
              <li key={n.href} className={`min-w-0 ${active ? "flex-[1.6] min-[390px]:flex-1" : "flex-1"}`}>
                <Link
                  href={n.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-16 flex-col items-center justify-center gap-0.5 rounded-2xl text-[10px] font-bold sm:text-xs ${
                    active ? "text-moss-800" : "text-ink-soft"
                  }`}
                >
                  <span className={`grid h-7 w-12 place-items-center rounded-full transition ${active ? "pop bg-moss-100" : ""}`}>
                    <Icon name={n.icon} size={22} />
                  </span>
                  {/* Layar sempit: hanya label aktif yang terlihat; lainnya tetap dibaca pembaca layar. */}
                  <span className={active ? "" : "max-[389px]:sr-only"}>{n.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
