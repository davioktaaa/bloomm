import type { Metadata } from "next";
import { OnboardingFlow } from "@/components/OnboardingFlow";
import { Logo } from "@/components/Chrome";
import Link from "next/link";

export const metadata: Metadata = { title: "Pengenalan" };

export default function OnboardingPage() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-2xl flex-col px-5 py-5">
      <header>
        <Link href="/" aria-label="PROJECT BLOOM, ke beranda">
          <Logo />
        </Link>
      </header>
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col justify-center py-8 outline-none">
        <h1 className="sr-only">Pengenalan PROJECT BLOOM</h1>
        <OnboardingFlow />
      </main>
    </div>
  );
}
