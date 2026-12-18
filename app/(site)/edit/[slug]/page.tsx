import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CollectionBarPlaceholder, CollectionView } from "@/components/CollectionView";
import { SareeGrid } from "@/components/SareeGrid";
import { en } from "@/content/en";
import { getShop } from "@/lib/shop";
import { getOccasions, getSarees } from "@/lib/catalog";
import { FILTER_KEYS, hasOccasion, sortForDisplay } from "@/lib/filters";
import { toCard } from "@/lib/types";

/** Edit pages are already one occasion, so they offer every filter but that one. */
const EDIT_KEYS = FILTER_KEYS.filter((k) => k !== "occasion");

// A save in /admin clears the built pages; this lets them render again on the next visit. Without it
// they answer with an error, as the header reads the address outside a Suspense boundary.
export const instant = false;

/** Ad landing pages, one per occasion tag in the catalog: /edit/bridal, /edit/festive. */
export async function generateStaticParams() {
  const occasions = await getOccasions();
  return occasions.map((o) => ({ slug: o.slug }));
}

/** A slug in another script (a Marathi occasion, say) arrives percent-encoded. */
function decodeSlug(param: string): string {
  try {
    return decodeURIComponent(param).normalize("NFC").toLowerCase();
  } catch {
    return param;
  }
}

async function copyFor(param: string) {
  const slug = decodeSlug(param);
  const occasion = (await getOccasions()).find((o) => o.slug === slug);
  if (!occasion) return null;
  return { occasion, copy: en.edits.pages[slug] ?? en.edits.fallback(occasion.label) };
}

export async function generateMetadata({ params }: PageProps<"/edit/[slug]">): Promise<Metadata> {
  const found = await copyFor((await params).slug);
  return { title: found?.copy.title ?? en.notFound.title };
}

async function Edit({ params }: Pick<PageProps<"/edit/[slug]">, "params">) {
  const shop = await getShop();
  const slug = decodeSlug((await params).slug);
  const found = await copyFor(slug);
  if (!found) notFound();
  const sarees = sortForDisplay((await getSarees()).filter((s) => hasOccasion(s, slug))).map(toCard);
  const bridal = slug === "bridal";

  return (
    <>
      <header className="page-x mb-6 text-center md:mb-8">
        <p className={`eyebrow ${bridal ? "text-wine" : "text-zari-text"}`}>{en.edits.eyebrow(slug)}</p>
        <h1 className={`mt-1 text-[34px] md:text-[48px] ${bridal ? "text-wine" : ""}`}>{found.copy.title}</h1>
        <div className={`mx-auto mt-4 h-px w-16 ${bridal ? "bg-wine" : "bg-zari"}`} aria-hidden="true" />
        <p className="mx-auto mt-4 max-w-xl text-ink">{found.copy.intro}</p>
        <p className="mt-2 text-[0.875rem] text-muted">{en.collection.count(sarees.length)}</p>
      </header>
      <Suspense
        fallback={
          <>
            <CollectionBarPlaceholder />
            <div className="page-x mt-6">
              <SareeGrid sarees={sarees} showPrices={shop.showPrices} label={found.copy.title} eagerFirst />
            </div>
          </>
        }
      >
        <CollectionView sarees={sarees} showPrices={shop.showPrices} keys={EDIT_KEYS} label={found.copy.title} />
      </Suspense>
      <div className="page-x mt-12 text-center">
        <Link href="/collection" className="btn btn-primary btn-compact">
          {en.edits.seeAll}
        </Link>
      </div>
    </>
  );
}

export default function EditPage(props: PageProps<"/edit/[slug]">) {
  return (
    <div className="pt-8 md:pt-12">
      {/* A full screen tall, so the footer never shows and then jumps down when the sarees arrive. */}
      <Suspense fallback={<div className="page-x min-h-svh" aria-busy="true" />}>
        <Edit params={props.params} />
      </Suspense>
    </div>
  );
}
