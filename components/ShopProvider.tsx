"use client";

import { createContext, useContext, type ReactNode } from "react";
import { defaultShop, type ShopDetails } from "@/lib/shopDetails";

const ShopContext = createContext<ShopDetails | null>(null);

/** Hands the shop's details (from Supabase or content/site.ts) to client components. */
export function ShopProvider({ shop, children }: { shop: ShopDetails; children: ReactNode }) {
  return <ShopContext.Provider value={shop}>{children}</ShopContext.Provider>;
}

export function useShop(): ShopDetails {
  return useContext(ShopContext) ?? defaultShop();
}
