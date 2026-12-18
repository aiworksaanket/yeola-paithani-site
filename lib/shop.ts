/** The shop's details for the public pages, from Supabase when set up, else content/site.ts. */
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { shopFromRow, type ShopRow } from "@/lib/db";
import { defaultShop, type ShopDetails } from "@/lib/shopDetails";
import { shopSlug, supabaseConfigured } from "@/lib/supabase/config";
import { publicClient } from "@/lib/supabase/public";

export const SHOP_TAG = "shop";

/** The last details read successfully, kept in memory for this server instance. */
let lastGood: ShopDetails | null = null;

export async function getShop(): Promise<ShopDetails> {
  "use cache";
  cacheTag(SHOP_TAG);
  const fallback = defaultShop();
  try {
    if (!supabaseConfigured()) {
      cacheLife({ stale: 300, revalidate: 3600, expire: 60 * 60 * 24 * 30 });
      return fallback;
    }
    const { data, error } = await publicClient().from("shops").select("*").eq("slug", shopSlug).maybeSingle<ShopRow>();
    if (error) throw new Error(error.message);
    if (!data) throw new Error(`no shop with slug "${shopSlug}"`);
    // Saves in /admin refresh this at once (updateTag); the hour is only a safety net.
    cacheLife({ stale: 300, revalidate: 3600, expire: 60 * 60 * 24 * 30 });
    lastGood = shopFromRow(data, fallback);
    return lastGood;
  } catch (error) {
    console.error(`[shop] could not read the shop from Supabase: ${(error as Error).message}`);
    // Try again within a minute, so a short outage never leaves old details up for an hour.
    cacheLife({ stale: 30, revalidate: 60, expire: 3600 });
    return lastGood ?? fallback;
  }
}
