/**
 * The shop's details as the site uses them. They come from the shop's row in Supabase when the
 * database is set up, and from content/site.ts otherwise (also the fallback if the database is down).
 * No server-only imports here: client components read the same shape through useShop().
 */
import { site } from "@/content/site";

export type ShopDetails = {
  shopName: string;
  /** Full international form, digits only, e.g. 919876543210. */
  whatsappNumber: string;
  /** For the Call links; empty means call the WhatsApp number. Digits only. */
  phone: string;
  address: string;
  hours: string;
  hoursTable: [string, string][];
  mapUrl: string;
  googleReviewsUrl: string;
  instagramUrl: string;
  showPrices: boolean;
  /** Keeps search engines away while the site is a demo. */
  hideFromSearch: boolean;
};

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "").replace(/^0+/, "");
}

/**
 * A phone number as WhatsApp and tel: links need it: digits only, with the country code. Owners
 * type 98765 43210, 098765 43210 or +91 98765 43210; a bare 10-digit number is an Indian one.
 */
export function phoneNumber(value: string): string {
  const digits = digitsOnly(value).replace(/^910(?=\d{10}$)/, "91");
  return digits.length === 10 ? `91${digits}` : digits;
}

/** A full international number has 11 to 15 digits. The placeholder 91XXXXXXXXXX has two. */
export function isPhoneNumber(value: string): boolean {
  return /^\d{11,15}$/.test(value);
}

/** content/site.ts, with the WhatsApp number from NEXT_PUBLIC_WHATSAPP_NUMBER when it is set. */
export function defaultShop(): ShopDetails {
  return {
    shopName: site.shopName,
    whatsappNumber: phoneNumber(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "") || site.whatsappNumber,
    phone: "",
    address: site.address,
    hours: site.hours,
    hoursTable: site.hoursTable,
    mapUrl: site.mapUrl,
    googleReviewsUrl: site.googleReviewsUrl,
    instagramUrl: site.instagramUrl,
    showPrices: site.showPrices,
    hideFromSearch: site.isDemo,
  };
}

/** The number for tel: links. */
export function callNumber(shop: ShopDetails): string {
  return shop.phone || shop.whatsappNumber;
}
