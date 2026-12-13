"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { HeartIcon, WhatsAppIcon } from "@/components/Icons";
import { Photo } from "@/components/Photo";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { en } from "@/content/en";
import { displayPrice } from "@/lib/format";
import { toggleShortlist, useShortlist } from "@/lib/shortlist";
import type { Saree } from "@/lib/types";

/**
 * The main buttons (full-width WhatsApp, then an "Add to shortlist" pill), and on phones a bottom
 * bar that slides up once those buttons have scrolled away. Sold: shortlist is disabled and
 * WhatsApp asks for a similar saree.
 */
export function SareeActions({ saree, showPrices }: { saree: Saree; showPrices: boolean }) {
  const list = useShortlist();
  const saved = !!list?.includes(saree.slug);
  const sold = saree.status === "Sold";
  const main = useRef<HTMLDivElement>(null);
  const [barShown, setBarShown] = useState(false);
  const intent = sold ? ({ type: "similar", saree } as const) : ({ type: "single", saree } as const);
  const askLabel = sold ? en.saree.askSimilar : en.saree.askWhatsApp;

  useEffect(() => {
    const el = main.current;
    if (!el) return;
    // Show the bar only once the buttons are above the screen, not before the shopper reaches them.
    // Read on scroll (once per frame), so a fast fling past the buttons still shows it.
    let frame = 0;
    const update = () => {
      frame = 0;
      setBarShown(el.getBoundingClientRect().bottom < 0);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <>
      <div ref={main} className="mt-6 grid gap-3">
        <WhatsAppLink intent={intent} className="btn btn-primary w-full">
          <WhatsAppIcon size={19} />
          {askLabel}
        </WhatsAppLink>
        {saved && !sold ? (
          <div className="grid">
            <button
              type="button"
              aria-pressed="true"
              onClick={() => toggleShortlist(saree.slug)}
              className="btn btn-pill w-full"
              aria-label={en.heart.remove(saree.name)}
            >
              <HeartIcon size={19} filled className="text-peacock" />
              <span>{en.saree.inShortlist}</span>
            </button>
            <Link href="/shortlist" className="sr-only focus:not-sr-only">
              {en.nav.shortlist}
            </Link>
          </div>
        ) : (
          <button type="button" aria-pressed={sold ? undefined : "false"} disabled={sold} onClick={() => toggleShortlist(saree.slug)} className="btn btn-pill w-full">
            <HeartIcon size={19} />
            <span>{en.saree.addToShortlist}</span>
          </button>
        )}
      </div>

      {/* Phones only. Hidden from screen readers while it is off screen. */}
      <div
        role="region"
        aria-label={en.saree.barLabel}
        aria-hidden={!barShown}
        inert={!barShown}
        data-state={barShown ? "shown" : "hidden"}
        className="action-bar fixed inset-x-0 bottom-0 z-40 border-t border-line bg-cream pb-[var(--safe-bottom)] shadow-[var(--shadow-sheet)] md:hidden"
      >
        <div className="flex h-[68px] items-center gap-3 px-4">
          <div className="hidden w-10 shrink-0 min-[380px]:block">
            <Photo src={saree.photos[0]} alt="" sizes="40px" rounded="sm" />
          </div>
          <p className="min-w-0 flex-1 truncate font-serif text-[18px] font-medium lining-nums tabular-nums text-heading">{displayPrice(saree.price, showPrices)}</p>
          {!sold && (
            <button
              type="button"
              aria-pressed={saved}
              aria-label={saved ? en.heart.remove(saree.name) : en.heart.add(saree.name)}
              onClick={() => toggleShortlist(saree.slug)}
              className={`grid size-11 shrink-0 place-items-center rounded-full border border-line bg-paper active:scale-95 ${saved ? "text-peacock" : "text-ink"}`}
            >
              <HeartIcon size={20} filled={saved} />
            </button>
          )}
          <WhatsAppLink intent={intent} className="btn btn-primary min-h-11 shrink-0 px-3.5 tracking-[0.06em]">
            <WhatsAppIcon size={18} />
            {sold ? en.saree.askSimilarShort : en.saree.askWhatsApp}
          </WhatsAppLink>
        </div>
      </div>
    </>
  );
}
