"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { CloseIcon } from "@/components/Icons";
import { Photo } from "@/components/Photo";
import { en } from "@/content/en";
import { displayPrice } from "@/lib/format";
import type { CardSaree } from "@/lib/types";

const WIDE = "(min-width: 48rem)";
function useWide(): boolean | null {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(WIDE);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(WIDE).matches,
    () => null,
  );
}

const Sheet = dynamic(() => import("@/components/Sheet").then((m) => m.Sheet), { ssr: false });
const GrabHandle = dynamic(() => import("@/components/Sheet").then((m) => m.GrabHandle), { ssr: false });

export type Hotspot = { saree: CardSaree; x: number; y: number };

function SareeMini({ saree, showPrices, onClose, showLink = true }: { saree: CardSaree; showPrices: boolean; onClose?: () => void; showLink?: boolean }) {
  return (
    <div className="flex items-center gap-4">
      <div className="w-[72px] shrink-0">
        <Photo src={saree.photos[0]} alt="" sizes="72px" rounded="sm" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="clamp-2 font-serif text-[18px] font-medium leading-tight text-heading">{saree.name}</p>
        <p className="mt-1 font-serif text-[16px] font-medium lining-nums tabular-nums text-heading">{displayPrice(saree.price, showPrices)}</p>
        {showLink && (
          <Link href={`/s/${saree.slug}`} onClick={onClose} className="link mt-1 inline-flex min-h-11 items-center text-[0.9375rem]">
            {en.home.viewSaree}
          </Link>
        )}
      </div>
    </div>
  );
}

/** One styled photo with round hotspots. A tap opens a small card: beside the photo on desktop, a bottom sheet on phones. */
export function LookOfTheWeek({ src, alt, hotspots, showPrices }: { src?: string; alt: string; hotspots: Hotspot[]; showPrices: boolean }) {
  const [open, setOpen] = useState<number | null>(null);
  const [everOpened, setEverOpened] = useState(false);
  const wide = useWide();
  const chosen = open === null ? null : hotspots[open];

  return (
    <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-[minmax(0,30rem)_minmax(0,22rem)] md:items-center md:justify-center md:gap-12">
      <div className="relative">
        <Photo src={src} alt={alt} sizes="(min-width: 48rem) 480px, calc(100vw - 2rem)" rounded="tile" />
        {hotspots.map((h, i) => (
          <button
            key={h.saree.slug}
            type="button"
            aria-label={en.home.hotspot(h.saree.name)}
            aria-expanded={open === i}
            aria-haspopup="dialog"
            onClick={() => {
              setOpen(open === i ? null : i);
              setEverOpened(true);
            }}
            style={{ left: `${h.x}%`, top: `${h.y}%` }}
            className="absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center"
          >
            <span className="hotspot-ring absolute size-8 rounded-full border-2 border-cream" aria-hidden="true" />
            <span className="size-4 rounded-full bg-cream shadow-[0_0_0_1px_rgb(26_42_34/0.25)]" aria-hidden="true" />
          </button>
        ))}
      </div>

      {/* Desktop: the card sits beside the photo. */}
      <div className="hidden md:block" aria-live="polite">
        {/* Before any dot is tapped, the card shows the first saree in the look. */}
        <div key={(chosen ?? hotspots[0]).saree.slug} className="fade-in rounded-[var(--radius-card)] border border-line bg-paper p-5">
          <SareeMini saree={(chosen ?? hotspots[0]).saree} showPrices={showPrices} showLink={false} />
          <Link href={`/s/${(chosen ?? hotspots[0]).saree.slug}`} className="btn btn-primary btn-compact mt-4 w-full">
            {en.home.lookCta}
          </Link>
        </div>
      </div>

      {/* Phones: a bottom sheet. */}
      {everOpened && wide === false && (
        <Sheet open={chosen !== null} onClose={() => setOpen(null)} side="bottom" label={en.home.lookTitle} className="bg-paper">
          <GrabHandle />
          <div className="flex items-center justify-between border-b border-line px-4 pb-2">
            <span className="w-11" />
            <p className="font-serif text-[20px] font-medium text-heading">{en.home.lookTitle}</p>
            <button type="button" onClick={() => setOpen(null)} aria-label={en.saree.closeViewer} className="grid size-11 place-items-center text-ink">
              <CloseIcon size={20} />
            </button>
          </div>
          <div className="px-4 py-5">{chosen && <SareeMini saree={chosen.saree} showPrices={showPrices} onClose={() => setOpen(null)} />}</div>
        </Sheet>
      )}
    </div>
  );
}
