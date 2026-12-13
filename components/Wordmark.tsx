"use client";

import { Diamond } from "@/components/Icons";
import { useShop } from "@/components/ShopProvider";

/** "◆ Yeola Paithani House" in italic serif. A text wordmark, no logo file. */
export function Wordmark({ className = "", light = false }: { className?: string; light?: boolean }) {
  const shop = useShop();
  return (
    <span
      translate="no"
      className={`inline-flex items-center gap-2 whitespace-nowrap font-[family-name:var(--font-wordmark)] italic font-medium leading-none ${light ? "text-on-dark" : "text-peacock"} ${className}`}
    >
      <Diamond size={6} className="shrink-0 text-zari" />
      {shop.shopName}
    </span>
  );
}
