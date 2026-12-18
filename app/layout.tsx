import type { Metadata, Viewport } from "next";
import { Arapey, Cormorant_Garamond, Roboto } from "next/font/google";
import { ShopProvider } from "@/components/ShopProvider";
import { getShop } from "@/lib/shop";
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

export async function generateMetadata(): Promise<Metadata> {
  const shop = await getShop();
  return {
    metadataBase: process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : undefined,
    title: { default: shop.shopName, template: `%s · ${shop.shopName}` },
    description,
    // The picture WhatsApp and Instagram show beside a shared link. Saree pages use their own photo.
    openGraph: { title: shop.shopName, description, type: "website", locale: "en_IN", images: [{ url: "/images/share.jpg", width: 1200, height: 630 }] },
    // The demo should not be indexed by search engines.
    robots: shop.hideFromSearch ? { index: false, follow: false } : undefined,
  };
}

export const viewport: Viewport = {
  themeColor: "#fcf7ef",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const shop = await getShop();
  return (
    <html lang="en" className={`${arapey.variable} ${cormorantItalic.variable} ${roboto.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <ShopProvider shop={shop}>{children}</ShopProvider>
      </body>
    </html>
  );
}
