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
