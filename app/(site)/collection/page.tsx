import type { Metadata } from "next";
import { Suspense } from "react";
import { CollectionBarPlaceholder, CollectionView } from "@/components/CollectionView";
import { SareeGrid } from "@/components/SareeGrid";
import { en } from "@/content/en";
import { getShop } from "@/lib/shop";
import { getSarees } from "@/lib/catalog";
import { sortForDisplay } from "@/lib/filters";
import { toCard } from "@/lib/types";

export const metadata: Metadata = { title: en.collection.title };

export default async function CollectionPage() {
  const shop = await getShop();
  const sarees = sortForDisplay(await getSarees()).map(toCard);
  return (
    <div className="pt-8 md:pt-12">
      <header className="page-x mb-6 text-center md:mb-8">
        <p className="eyebrow text-zari-text">{en.collection.eyebrow}</p>
        <h1 className="mt-1 text-[34px] md:text-[48px]">{en.collection.title}</h1>
        <p className="mt-2 text-[0.875rem] text-muted">{en.collection.count(sarees.length)}</p>
      </header>
      {/* The full, unfiltered list is in the first HTML; filters from the URL apply once the page is live. */}
      <Suspense
        fallback={
          <>
            <CollectionBarPlaceholder />
            <div className="page-x mt-6">
              <SareeGrid sarees={sarees} showPrices={shop.showPrices} label={en.collection.title} eagerFirst />
            </div>
          </>
        }
      >
        <CollectionView sarees={sarees} showPrices={shop.showPrices} />
      </Suspense>
    </div>
  );
}
