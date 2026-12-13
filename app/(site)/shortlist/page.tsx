import { toCard } from "@/lib/types";
import type { Metadata } from "next";
import { ShortlistView } from "@/components/ShortlistView";
import { en } from "@/content/en";
import { getShop } from "@/lib/shop";
import { getSarees } from "@/lib/catalog";

export const metadata: Metadata = { title: en.shortlist.title };

export default async function ShortlistPage() {
  const shop = await getShop();
  const sarees = await getSarees();
  return (
    <div className="pt-8 md:pt-12">
      <header className="page-x mb-6 text-center">
        <h1 className="text-[34px] md:text-[48px]">{en.shortlist.title}</h1>
        <p className="mx-auto mt-2 max-w-md text-muted">{en.shortlist.intro}</p>
      </header>
      <ShortlistView sarees={sarees.map(toCard)} showPrices={shop.showPrices} />
    </div>
  );
}
