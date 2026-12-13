import { CARD_SIZES, ROW_SIZES, SareeCard } from "@/components/SareeCard";
import type { CardSaree } from "@/lib/types";

/** 2 columns on phones, 3 on tablets, 4 on desktop. */
export function SareeGrid({
  sarees,
  showPrices,
  label,
  eagerFirst = false,
}: {
  sarees: CardSaree[];
  showPrices: boolean;
  label?: string;
  /** The grid starts near the top of the page, so its first photo is the largest thing on screen. */
  eagerFirst?: boolean;
}) {
  return (
    <ul aria-label={label} className="reveal grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-6 md:gap-y-12 xl:grid-cols-4">
      {sarees.map((s, i) => (
        <li key={s.slug}>
          <SareeCard saree={s} showPrices={showPrices} sizes={CARD_SIZES} headingLevel="h2" eager={eagerFirst && i < 2} />
        </li>
      ))}
    </ul>
  );
}

/** A sideways row of cards with scroll snap; the next card peeks in. */
export function SareeRow({
  sarees,
  showPrices,
  label,
  onDark = false,
  id,
}: {
  sarees: CardSaree[];
  showPrices: boolean;
  label: string;
  onDark?: boolean;
  id?: string;
}) {
  return (
    <ul id={id} aria-label={label} className="row-scroll reveal gap-3 px-4 md:gap-6 md:px-10 xl:px-[max(2.5rem,calc((100vw-1320px)/2))]">
      {sarees.map((s) => (
        <li key={s.slug} className="w-[66%] max-w-[300px] min-[600px]:w-[40%] md:w-[calc((100%-4.5rem)/4)]">
          <SareeCard saree={s} showPrices={showPrices} sizes={ROW_SIZES} onDark={onDark} />
        </li>
      ))}
    </ul>
  );
}
