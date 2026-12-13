import { Analytics } from "@vercel/analytics/next";
import type { ReactNode } from "react";
import { AnnouncementBar } from "@/components/DemoStrip";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { MetaPixel } from "@/components/MetaPixel";
import { PageTransition } from "@/components/PageTransition";
import { RefCapture } from "@/components/RefCapture";
import { RevealOnScroll } from "@/components/Reveal";
import { en } from "@/content/en";
import { getSarees } from "@/lib/catalog";
import { facets, sortForDisplay } from "@/lib/filters";
import { getShop } from "@/lib/shop";
import { toCard } from "@/lib/types";

/** The shop's header, footer and site-wide helpers around every public page (not /admin). */
export async function SiteChrome({ children }: { children: ReactNode }) {
  const [sarees, shop] = await Promise.all([getSarees(), getShop()]);
  const cards = sortForDisplay(sarees).map(toCard);
  const { colours, motifs } = facets(cards);
  return (
    <>
      <a href="#main" className="sr-only z-50 rounded-[var(--radius-btn)] bg-peacock px-4 py-3 text-on-dark focus:not-sr-only focus:fixed focus:left-2 focus:top-2">
        {en.skipToContent}
      </a>
      <AnnouncementBar />
      <Header data={{ cards, colours, motifs, showPrices: shop.showPrices }} />
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        <PageTransition>{children}</PageTransition>
      </main>
      <Footer />
      <RefCapture />
      <RevealOnScroll />
      <MetaPixel />
      <Analytics />
    </>
  );
}
