"use client";

import type { ReactNode } from "react";
import { useShop } from "@/components/ShopProvider";
import { readRef, siteUrl, useIsDesktop } from "@/lib/client";
import { trackWhatsAppTap, type TapType } from "@/lib/track";
import type { ShopDetails } from "@/lib/shopDetails";
import type { CardSaree } from "@/lib/types";
import {
  normalizeNumber,
  shortlistMessage,
  similarMessage,
  singleMessage,
  videoCallMessage,
  waLink,
  type ShopperDetails,
} from "@/lib/whatsapp";

export type WhatsAppIntent =
  | { type: "single"; saree: CardSaree }
  | { type: "similar"; saree: CardSaree }
  | { type: "video_call" }
  | { type: "chat" }
  | { type: "shortlist"; sarees: CardSaree[]; details: ShopperDetails };

/** Built at tap time from the sarees actually chosen, the visit's ref and the site address. */
export function buildWhatsAppUrl(intent: WhatsAppIntent, shop: ShopDetails): { url: string; codes: string[]; ref: string | null } {
  const ref = readRef();
  const opts = { siteUrl: siteUrl(), showPrices: shop.showPrices, ref };
  let message: string;
  let codes: string[] = [];
  switch (intent.type) {
    case "single":
      message = singleMessage(intent.saree, opts);
      codes = [intent.saree.code];
      break;
    case "similar":
      message = similarMessage(intent.saree, opts);
      codes = [intent.saree.code];
      break;
    case "video_call":
      message = videoCallMessage(opts);
      break;
    case "chat":
      // A plain chat with nothing typed, for general questions.
      return { url: `https://wa.me/${normalizeNumber(shop.whatsappNumber)}`, codes, ref };
    case "shortlist":
      message = shortlistMessage(intent.sarees, intent.details, opts);
      codes = intent.sarees.map((s) => s.code);
      break;
  }
  return { url: waLink(shop.whatsappNumber, message), codes, ref };
}

/**
 * A link that opens WhatsApp with the message typed. New tab on a computer, same tab on a phone.
 * The href is rebuilt on every tap so it always carries the current shortlist and ref.
 */
export function WhatsAppLink({
  intent,
  className = "btn btn-primary",
  children,
  ariaLabel,
}: {
  intent: WhatsAppIntent;
  className?: string;
  children: ReactNode;
  ariaLabel?: string;
}) {
  const desktop = useIsDesktop();
  const shop = useShop();
  const tapType: TapType = intent.type;
  return (
    <a
      href={`https://wa.me/${normalizeNumber(shop.whatsappNumber)}`}
      target={desktop ? "_blank" : undefined}
      rel="noopener noreferrer"
      className={className}
      aria-label={ariaLabel}
      onClick={(event) => {
        const { url, codes, ref } = buildWhatsAppUrl(intent, shop);
        event.currentTarget.href = url;
        trackWhatsAppTap(tapType, codes, ref);
      }}
    >
      {children}
    </a>
  );
}
