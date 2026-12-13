import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Arapey, Cormorant_Garamond, Roboto } from "next/font/google";
import { AnnouncementBar } from "@/components/DemoStrip";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { MetaPixel } from "@/components/MetaPixel";
import { PageTransition } from "@/components/PageTransition";
import { RefCapture } from "@/components/RefCapture";
import { RevealOnScroll } from "@/components/Reveal";
import { en } from "@/content/en";
import { site } from "@/content/site";
import { getSarees } from "@/lib/catalog";
import { facets, sortForDisplay } from "@/lib/filters";
import { toCard } from "@/lib/types";
import "./globals.css";

// Serif: Arapey, a calm book serif for headings, names, prices and nav (the Gehen-style pass,
// Dec 2026). It has one weight, 400, upright and italic, so nothing on the site asks for a bolder one.
const arapey = Arapey({
  variable: "--font-arapey",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

// The wordmark keeps its own italic Cormorant, so the shop name still reads as ours. Preloaded:
// arriving late, it nudged the header wordmark (CLS 0.0005).
const cormorantItalic = Cormorant_Garamond({
  variable: "--font-cormorant-italic",
  subsets: ["latin"],
  weight: "500",
  style: "italic",
  display: "swap",
  preload: true,
});

// Sans: Roboto 400 and 500, for body text, labels, footer links and button labels.
const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

const description = "Paithani sarees from Yeola, Maharashtra. Browse, shortlist, and ask on WhatsApp.";

export const metadata: Metadata = {
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : undefined,
  title: { default: site.shopName, template: `%s · ${site.shopName}` },
  description,
  openGraph: { title: site.shopName, description, type: "website", locale: "en_IN" },
  // The demo should not be indexed by search engines.
  robots: site.isDemo ? { index: false, follow: false } : undefined,
};

export const viewport: Viewport = {
  themeColor: "#fcf7ef",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const sarees = await getSarees();
  const cards = sortForDisplay(sarees).map(toCard);
  const { colours, motifs } = facets(cards);
  return (
    <html lang="en" className={`${arapey.variable} ${cormorantItalic.variable} ${roboto.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only z-50 rounded-[var(--radius-btn)] bg-peacock px-4 py-3 text-on-dark focus:not-sr-only focus:fixed focus:left-2 focus:top-2">
          {en.skipToContent}
        </a>
        <AnnouncementBar />
        <Header data={{ cards, colours, motifs, showPrices: site.showPrices }} />
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
          <PageTransition>{children}</PageTransition>
        </main>
        <Footer />
        <RefCapture />
        <RevealOnScroll />
        <MetaPixel />
        <Analytics />
      </body>
    </html>
  );
}
