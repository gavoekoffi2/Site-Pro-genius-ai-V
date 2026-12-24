import type { Metadata, Viewport } from "next";
import { Archivo, Montserrat } from "next/font/google";
import "./globals.css";
import { defaultLocale, getDictionary } from "@/lib/i18n";
import SmoothScroll from "@/components/providers/SmoothScroll";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Sound from "@/components/Sound";

// Archivo est variable en graisse ET en largeur : l’axe « wdth » est animé
// au défilement (les mains compriment le titre, le contact le libère).
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

// Uniquement pour le nom dans le logo.
const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: "700",
  display: "swap",
});

const dict = getDictionary();
const MODE = `var d=document.documentElement;d.classList.add("js");try{localStorage.getItem("calm")&&d.setAttribute("data-calm","")}catch(e){}`;
const SITE_URL = "https://progenius.ai";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${dict.meta.siteName} — ${dict.meta.tagline}`,
    template: `%s — ${dict.meta.siteName}`,
  },
  description: dict.meta.description,
  keywords: [
    "intelligence artificielle",
    "IA Afrique",
    "agents IA",
    "automatisation IA",
    "SaaS IA",
    "startup africaine",
    "Pro Genius AI",
  ],
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: SITE_URL,
    siteName: dict.meta.siteName,
    title: `${dict.meta.siteName} — ${dict.meta.tagline}`,
    description: dict.meta.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${dict.meta.siteName} — ${dict.meta.tagline}`,
    description: dict.meta.description,
  },
  robots: { index: true, follow: true },
  alternates: {
    canonical: SITE_URL,
    languages: { fr: SITE_URL },
  },
};

export const viewport: Viewport = {
  themeColor: "#02040d",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang={defaultLocale} className={`${archivo.variable} ${montserrat.variable}`} suppressHydrationWarning>
      <head>
        {/* Avant le premier rendu : les états masqués n’existent qu’avec JS, et la version calme est mémorisée. */}
        <script dangerouslySetInnerHTML={{ __html: MODE }} />
      </head>
      <body>
        <SmoothScroll>
          <Navbar />
          <Sound />
          <main id="contenu" className="relative">{children}</main>
          <Footer />
        </SmoothScroll>
      </body>
    </html>
  );
}
