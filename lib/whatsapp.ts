/**
 * WhatsApp click-to-chat messages. Pure functions, no browser APIs, so they are unit-tested.
 *
 * Link format: https://wa.me/<number>?text=<message>
 *  - number: full international number, digits only (no +, leading zeros, brackets or dashes)
 *  - message: encoded with encodeURIComponent (spaces become %20, line breaks %0A)
 * The link only types the message; the shopper still presses Send.
 */
import { en } from "@/content/en";
import { rupees } from "@/lib/format";
import type { Saree } from "@/lib/types";

export type MessageOptions = {
  /** The site's own address, used for each saree's page link. No trailing slash needed. */
  siteUrl: string;
  showPrices: boolean;
  ref?: string | null;
};

export type ShopperDetails = { name?: string; city?: string; event?: string };

type SareeForMessage = Pick<Saree, "code" | "name" | "slug" | "motif" | "price">;

const w = en.whatsapp;

/**
 * Full international number with no plus sign, spaces, brackets, dashes or leading zeros.
 * Any other character is kept, so the demo placeholder 91XXXXXXXXXX stays as is.
 */
export function normalizeNumber(raw: string): string {
  return raw.replace(/[\s+().-]/g, "").replace(/^0+/, "");
}

export function waLink(number: string, message: string): string {
  return `https://wa.me/${normalizeNumber(number)}?text=${encodeURIComponent(message)}`;
}

function trimSlash(url: string): string {
  return url.replace(/\/+$/, "");
}

/**
 * Short English pallu note, e.g. "Mor (peacock)" gives "peacock pallu".
 * Left out when the motif has no English name in brackets, or when the saree's name already says it.
 */
export function palluNote(saree: Pick<Saree, "name" | "motif">): string | null {
  const match = saree.motif.match(/\(([^)]+)\)/);
  if (!match) return null;
  const english = match[1].trim().toLowerCase();
  if (!english || saree.name.toLowerCase().includes(english)) return null;
  return `${english} ${w.pallu}`;
}

/** "YP-014 Rani pink Pure Paithani, peacock pallu, ₹18,500" */
export function sareeLine(saree: SareeForMessage, showPrices: boolean): string {
  const parts = [`${saree.code} ${saree.name}`];
  const note = palluNote(saree);
  if (note) parts.push(note);
  if (showPrices) parts.push(rupees(saree.price));
  return parts.join(", ");
}

export function sareeUrl(siteUrl: string, slug: string): string {
  return `${trimSlash(siteUrl)}/s/${slug}`;
}

function refLine(ref?: string | null): string[] {
  return ref ? [`${w.ref}: ${ref}`] : [];
}

/** "Name: Priya  City: Pune  Event: wedding on 12 Feb", leaving out empty parts. */
export function detailsLine(details: ShopperDetails = {}): string | null {
  const parts: string[] = [];
  const name = details.name?.trim();
  const city = details.city?.trim();
  const event = details.event?.trim();
  if (name) parts.push(`${w.name}: ${name}`);
  if (city) parts.push(`${w.city}: ${city}`);
  if (event) parts.push(`${w.event}: ${event}`);
  return parts.length ? parts.join("  ") : null;
}

export function shortlistMessage(
  sarees: SareeForMessage[],
  details: ShopperDetails,
  opts: MessageOptions,
): string {
  const lines = [w.greetingList];
  sarees.forEach((saree, i) => {
    lines.push(`${i + 1}. ${sareeLine(saree, opts.showPrices)}`);
    lines.push(`   ${sareeUrl(opts.siteUrl, saree.slug)}`);
  });
  const who = detailsLine(details);
  if (who) lines.push(who);
  lines.push(...refLine(opts.ref));
  return lines.join("\n");
}

export function singleMessage(saree: SareeForMessage, opts: MessageOptions): string {
  return [
    w.greetingOne,
    sareeLine(saree, opts.showPrices),
    sareeUrl(opts.siteUrl, saree.slug),
    ...refLine(opts.ref),
  ].join("\n");
}

export function similarMessage(saree: SareeForMessage, opts: MessageOptions): string {
  return [
    w.greetingSimilar,
    sareeLine(saree, opts.showPrices),
    sareeUrl(opts.siteUrl, saree.slug),
    ...refLine(opts.ref),
  ].join("\n");
}

export function videoCallMessage(opts: Pick<MessageOptions, "ref">): string {
  return [w.greetingVideo, ...refLine(opts.ref)].join("\n");
}
