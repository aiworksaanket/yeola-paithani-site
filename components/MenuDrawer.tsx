"use client";

import Link from "next/link";
import { useState } from "react";
import type { NavData } from "@/components/Header";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon, WhatsAppIcon } from "@/components/Icons";
import { Sheet } from "@/components/Sheet";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { Wordmark } from "@/components/Wordmark";
import { en } from "@/content/en";
import { useShop } from "@/components/ShopProvider";
import { filterHref } from "@/lib/filters";

const rowClass = "flex min-h-14 w-full items-center justify-between gap-3 border-b border-line px-5 text-left font-serif text-[19px] font-medium text-heading";

const LINKS = [
  { href: "/collection", label: en.nav.collection },
  { href: "/collection?type=Pure", label: en.nav.pure },
  { href: "/collection?type=Semi", label: en.nav.semi },
  { href: "/edit/bridal", label: en.nav.bridal },
  { href: "/edit/festive", label: en.nav.festive },
  { href: "/watch", label: en.nav.videos },
];
const LINKS_AFTER = [
  { href: "/story", label: en.nav.story },
  { href: "/visit", label: en.nav.visitUs },
];

/** The phone and tablet menu: slides in from the left; colour and motif open a sub-panel over it. */
export function MenuDrawer({ open, onClose, data }: { open: boolean; onClose: () => void; data: NavData }) {
  const [sub, setSub] = useState<"colour" | "motif" | null>(null);
  const shop = useShop();
  const close = () => {
    setSub(null);
    onClose();
  };
  const subs = [
    { id: "colour" as const, label: en.nav.byColour, values: data.colours },
    { id: "motif" as const, label: en.nav.byMotif, values: data.motifs },
  ].filter((s) => s.values.length > 0);

  return (
    <Sheet open={open} onClose={close} side="left" label={en.nav.menuTitle} className="overflow-hidden bg-paper">
      <div className="flex min-h-15 shrink-0 items-center justify-between border-b border-line pl-2 pr-5">
        <button type="button" onClick={close} aria-label={en.nav.closeMenu} className="grid size-11 place-items-center text-ink">
          <CloseIcon size={22} />
        </button>
        <Wordmark className="text-[17px]" />
      </div>

      <nav aria-label={en.nav.mainLabel} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <ul>
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} onClick={close} className={rowClass}>
                {l.label}
              </Link>
            </li>
          ))}
          {subs.map((s) => (
            <li key={s.id}>
              <button type="button" className={rowClass} aria-expanded={sub === s.id} onClick={() => setSub(s.id)}>
                {s.label}
                <ChevronRightIcon size={18} className="shrink-0 text-muted" />
              </button>
            </li>
          ))}
          {LINKS_AFTER.map((l) => (
            <li key={l.href}>
              <Link href={l.href} onClick={close} className={rowClass}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        {subs.map((s) => (
          <div
            key={s.id}
            className="subpanel absolute inset-0 overflow-y-auto bg-paper"
            data-state={sub === s.id ? "open" : "closed"}
            inert={sub !== s.id}
          >
            <button type="button" onClick={() => setSub(null)} className={`${rowClass} justify-start text-[17px]`} aria-label={en.nav.back(s.label)}>
              <ChevronLeftIcon size={18} className="shrink-0 text-muted" />
              {s.label}
            </button>
            <ul>
              {s.values.map((v) => (
                <li key={v}>
                  <Link href={filterHref(s.id, v)} onClick={close} className={rowClass}>
                    {v}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-line px-5 pb-[calc(1.25rem+var(--safe-bottom))] pt-4">
        <WhatsAppLink intent={{ type: "chat" }} className="btn btn-primary w-full">
          <WhatsAppIcon size={18} />
          {en.nav.chat}
        </WhatsAppLink>
        <p className="mt-3 text-center text-[0.8125rem] text-muted">{shop.hours}</p>
      </div>
    </Sheet>
  );
}
