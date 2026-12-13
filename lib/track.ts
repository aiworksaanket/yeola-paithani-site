"use client";
/**
 * Count WhatsApp taps. We can count taps, not messages actually sent: the shopper
 * still has to press Send inside WhatsApp.
 */
import { track } from "@vercel/analytics";

export type TapType = "shortlist" | "single" | "similar" | "video_call" | "chat";

type Fbq = (command: string, event: string, data?: Record<string, unknown>) => void;

export function trackWhatsAppTap(type: TapType, codes: string[], ref: string | null) {
  const fbq = (window as unknown as { fbq?: Fbq }).fbq;
  // Meta Pixel standard event, so ads can optimise for enquiries. Only present when the pixel is set up.
  fbq?.("track", "Contact", {
    content_ids: codes,
    content_type: "product",
    button_type: type,
    ref: ref ?? undefined,
  });
  // Vercel Web Analytics custom event (custom events need a Pro or Enterprise plan; see README).
  track("whatsapp_tap", { type, codes: codes.join(",") || "none", ref: ref ?? "none" });
}
