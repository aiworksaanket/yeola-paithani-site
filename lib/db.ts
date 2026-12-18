/**
 * The shape of the database rows and how they map to what the site uses. Shared by the public
 * pages and the admin panel. scripts/db-seed.mjs writes the same shape.
 */
import { photoUrl } from "@/lib/supabase/config";
import { isPhoneNumber, phoneNumber, type ShopDetails } from "@/lib/shopDetails";
import type { Saree, SareeStatus, SareeType } from "@/lib/types";

export type ShopRow = {
  id: string;
  slug: string;
  name: string;
  whatsapp_number: string;
  phone: string;
  address: string;
  hours: string;
  hours_table: [string, string][];
  map_url: string;
  google_reviews_url: string;
  instagram_url: string;
  show_prices: boolean;
  hide_from_search: boolean;
  code_prefix: string;
  updated_at: string;
};

export type SareeRow = {
  id: string;
  shop_id: string;
  code: string;
  name: string;
  type: SareeType;
  colour: string;
  motif: string;
  border: string;
  price: number;
  status: SareeStatus;
  /** Storage paths in the saree-photos bucket (or /images/... files), cover first. */
  photos: string[];
  video: string | null;
  occasions: string[];
  is_new: boolean;
  silk_mark: boolean;
  description: string;
  fabric: string;
  zari: string;
  length: string;
  blouse_piece: string;
  hidden: boolean;
  sort_order: number;
  updated_at: string;
};

/** Trimmed, starting with a capital, and "bridal" beside "Bridal" kept once. */
export function tidyOccasions(occasions: string[]): string[] {
  const seen = new Map<string, string>();
  for (const raw of occasions) {
    const o = raw.trim();
    const key = o.toLowerCase();
    if (o && !seen.has(key)) seen.set(key, o[0].toUpperCase() + o.slice(1));
  }
  return [...seen.values()];
}

export function shopFromRow(row: ShopRow, fallback: ShopDetails): ShopDetails {
  const whatsapp = phoneNumber(row.whatsapp_number ?? "");
  return {
    shopName: row.name || fallback.shopName,
    // The copied placeholder (91XXXXXXXXXX) falls back to the env number.
    whatsappNumber: isPhoneNumber(whatsapp) ? whatsapp : fallback.whatsappNumber,
    phone: phoneNumber(row.phone ?? ""),
    address: row.address ?? "",
    hours: row.hours ?? "",
    // Empty when the owner removed every row: the Visit page then leaves the table out.
    hoursTable: Array.isArray(row.hours_table) ? row.hours_table : fallback.hoursTable,
    mapUrl: row.map_url ?? "",
    googleReviewsUrl: row.google_reviews_url ?? "",
    instagramUrl: row.instagram_url ?? "",
    showPrices: row.show_prices ?? true,
    hideFromSearch: row.hide_from_search ?? true,
  };
}

export function sareeFromRow(row: SareeRow): Saree {
  return {
    code: row.code,
    slug: row.code.toLowerCase(),
    name: row.name,
    type: row.type,
    colour: row.colour ?? "",
    motif: row.motif ?? "",
    border: row.border ?? "",
    price: row.price,
    status: row.status,
    photos: (row.photos ?? []).map(photoUrl),
    ...(row.video ? { video: row.video } : {}),
    occasions: tidyOccasions(row.occasions ?? []),
    isNew: row.is_new,
    silkMark: row.silk_mark,
    description: row.description ?? "",
    fabric: row.fabric ?? "",
    zari: row.zari ?? "",
    length: row.length ?? "",
    blousePiece: row.blouse_piece ?? "",
    isSample: false,
  };
}

/** "YP-072" after "YP-071": the highest number with the shop's prefix, plus one. */
export function nextCode(codes: string[], prefix = "YP"): string {
  let max = 0;
  for (const code of codes) {
    const m = new RegExp(`^${prefix}-(\\d+)$`, "i").exec(code.trim());
    if (m) max = Math.max(max, Number(m[1]));
  }
  return `${prefix}-${String(max + 1).padStart(3, "0")}`;
}
