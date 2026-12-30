import type { Metadata, Viewport } from "next";
import { Rosario, Sansita } from "next/font/google";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { MarkSprite } from "@/components/marks";
import { site } from "@/data/site";
import "./globals.css";

// Las dos son de Omnibus-Type, fundidora argentina.
const display = Sansita({ variable: "--font-display", subsets: ["latin"], weight: "700", display: "swap" });
const body = Rosario({ variable: "--font-body", subsets: ["latin"], display: "swap" });

const title = "Refugio Amaicha | Casas para tu estadía en Embalse, Córdoba";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: "%s | Refugio Amaicha" },
  description: site.description,
  openGraph: { type: "website", locale: "es_AR", siteName: site.name, title, description: site.description },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#1b54a3" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-AR" className={`${display.variable} ${body.variable}`}>
      <body>
        <MarkSprite />
        <a href="#contenido" className="skip">Saltar al contenido</a>
        <Header />
        <main id="contenido">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
