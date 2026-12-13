import { toCard } from "@/lib/types";
import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchView } from "@/components/SearchView";
import { en } from "@/content/en";
import { getShop } from "@/lib/shop";
import { getSarees } from "@/lib/catalog";

export const metadata: Metadata = { title: en.search.title };

export default async function SearchPage() {
  const shop = await getShop();
  const sarees = await getSarees();
  return (
    <div className="pt-8 md:pt-12">
      <h1 className="page-x mb-6 text-center text-[34px] md:text-[48px]">{en.search.title}</h1>
      <Suspense fallback={<div className="page-x min-h-40" aria-busy="true" />}>
        <SearchView sarees={sarees.map(toCard)} showPrices={shop.showPrices} />
      </Suspense>
    </div>
  );
}
