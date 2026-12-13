import Link from "next/link";
import { StatusLabel } from "@/components/Labels";
import { Photo } from "@/components/Photo";
import { QuickAddButton } from "@/components/QuickAddButton";
import { en } from "@/content/en";
import { displayPrice } from "@/lib/format";
import type { CardSaree } from "@/lib/types";

/** 2 columns on phones, 3 on tablets, 4 on desktop. */
export const CARD_SIZES = "(min-width: 80rem) 300px, (min-width: 48rem) 30vw, 46vw";
/** Sideways rows: about 1.4 cards on phones, 4 on desktop. */
export const ROW_SIZES = "(min-width: 80rem) 300px, (min-width: 48rem) 24vw, 66vw";

/**
 * Photo with a small square "+" in its bottom corner (adds to the shortlist), then the name in
 * serif and the price centred under it, and the code in small muted text. The whole card links to
 * the saree page.
 */
export function SareeCard({
  saree,
  showPrices,
  sizes = CARD_SIZES,
  eager = false,
  headingLevel = "h3",
  onDark = false,
}: {
  saree: CardSaree;
  showPrices: boolean;
  sizes?: string;
  /** Load the photo right away: only for the first card at the top of a page. */
  eager?: boolean;
  headingLevel?: "h2" | "h3";
  /** Cream text, for cards on the wine bridal band. */
  onDark?: boolean;
}) {
  const Heading = headingLevel;
  const sold = saree.status === "Sold";
  return (
    <article className="saree-card relative">
      <div className="relative">
        <Photo
          src={saree.photos[0]}
          altSrc={saree.photos[1]}
          alt={en.photo.sareeAlt(saree.name, en.photo.views[0])}
          sizes={sizes}
          eager={eager}
          quality={eager ? 50 : 60}
          imgClassName={sold ? "opacity-60" : ""}
        />
        <QuickAddButton saree={saree} className="absolute bottom-0.5 right-0.5 z-10" />
        {saree.status !== "Available" && <StatusLabel status={saree.status} className="absolute left-2.5 top-2.5" />}
      </div>
      <div className="px-1 pt-3 text-center">
        <Heading className={`clamp-2 text-[16px] leading-[1.45] md:text-[17px] ${onDark ? "text-on-dark" : ""}`}>
          <Link href={`/s/${saree.slug}`} className="after:absolute after:inset-0 after:rounded-[var(--radius-card)] after:content-['']">
            {saree.name}
          </Link>
        </Heading>
        <p className={`mt-1 text-[0.875rem] lining-nums tabular-nums ${onDark ? "text-on-dark" : "text-heading"}`}>
          {displayPrice(saree.price, showPrices)}
          <span className={`ml-2 text-[0.75rem] tracking-[0.04em] ${onDark ? "text-on-dark/80" : "text-muted"}`} translate="no">
            {saree.code}
          </span>
        </p>
      </div>
    </article>
  );
}
