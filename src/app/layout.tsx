import type { Metadata, Viewport } from "next";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/nunito";
import "./globals.css";
import { AppEffects } from "@/components/AppEffects";

export const metadata: Metadata = {
  title: {
    default: "PROJECT BLOOM — Mulai dari langkah kecil",
    template: "%s · PROJECT BLOOM",
  },
  description:
    "Petualangan hangat untuk memahami kebiasaan digital, membangun fokus, dan mengambil langkah kecil yang nyata. Bukan layanan diagnosis atau terapi.",
  applicationName: "PROJECT BLOOM",
  ...(process.env.NEXT_PUBLIC_SITE_URL ? { metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL) } : {}),
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "PROJECT BLOOM",
    title: "PROJECT BLOOM — Mulai dari langkah kecil",
    description: "Petualangan hangat untuk membangun kebiasaan, fokus, dan rasa ingin tahu.",
  },
  twitter: { card: "summary_large_image", title: "PROJECT BLOOM", description: "Mulai dari langkah kecil. Dunia kecilmu ikut tumbuh." },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#fbf6ec",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id">
      <body>
        <a href="#main" className="skip-link">
          Lewati ke konten utama
        </a>
        <AppEffects />
        {children}
      </body>
    </html>
  );
}
