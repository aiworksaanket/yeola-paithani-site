/**
 * Shop details. Everything here is SAMPLE data for the demo.
 * An owner changes these values (or the env vars noted below) to make the site theirs.
 */
export const site = {
  /** Sample name. */
  shopName: "Yeola Paithani House",
  /**
   * Placeholder WhatsApp number, kept as is so the whole flow can be tested.
   * A real number in NEXT_PUBLIC_WHATSAPP_NUMBER (full international format, digits only) replaces it.
   */
  whatsappNumber: "91XXXXXXXXXX",
  address: "Yeola, Nashik district, Maharashtra",
  hours: "Mon to Sat, 10 AM to 8 PM",
  /** The same hours, day by day, for the table on the Visit page. Keep both in step. */
  hoursTable: [
    ["Monday to Saturday", "10 AM to 8 PM"],
    ["Sunday", "Closed"],
  ] as [string, string][],
  /** Empty links stay hidden on the site. */
  mapUrl: "",
  googleReviewsUrl: "",
  instagramUrl: "",
  /** When false, every price shows "Price on request" and prices are left out of WhatsApp messages. */
  showPrices: true,
  /** While true, a thin strip at the top of every page says the catalog is a demo. */
  isDemo: true,
};

/** The WhatsApp number in use: env var first, then the placeholder above. Digits only. */
export function whatsappNumber(): string {
  const fromEnv = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";
  const digits = fromEnv.replace(/\D/g, "").replace(/^0+/, ""); // a real number: digits only
  return digits || site.whatsappNumber;
}
