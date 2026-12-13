import { en } from "@/content/en";

const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** "₹18,500" (Indian digit grouping, so ₹1,50,000 for a lakh and a half). */
export function rupees(amount: number): string {
  return `₹${inr.format(amount)}`;
}

/** The price as shown on the site, or "Price on request" when prices are hidden. */
export function displayPrice(amount: number, showPrices: boolean): string {
  return showPrices ? rupees(amount) : en.price.onRequest;
}
