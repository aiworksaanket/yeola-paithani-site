"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { RowArrows } from "@/components/RowArrows";
import { SareeRow } from "@/components/SareeGrid";
import { en } from "@/content/en";
import type { CardSaree } from "@/lib/types";

/** Two tabs, Pure and Semi, each with its own sideways row; "View all" follows the active tab. */
export function TabbedRow({ pure, semi, showPrices }: { pure: CardSaree[]; semi: CardSaree[]; showPrices: boolean }) {
  const [tab, setTab] = useState<"Pure" | "Semi">(pure.length ? "Pure" : "Semi");
  const id = useId();
  const tabs = [
    { key: "Pure" as const, label: en.nav.pure, list: pure },
    { key: "Semi" as const, label: en.nav.semi, list: semi },
  ].filter((t) => t.list.length > 0);
  return (
    <div>
      <div role="tablist" aria-label={en.home.tabsTitle} className="page-x flex justify-center gap-8">
        {tabs.map((t, i) => (
          <button
            key={t.key}
            id={`${id}-tab-${t.key}`}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            aria-controls={`${id}-panel-${t.key}`}
            tabIndex={tab === t.key ? 0 : -1}
            onClick={() => setTab(t.key)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                const next = tabs[(i + 1) % tabs.length];
                setTab(next.key);
                document.getElementById(`${id}-tab-${next.key}`)?.focus();
              }
            }}
            className={`relative inline-flex min-h-11 items-center font-serif text-[22px] font-medium md:text-[26px] ${
              tab === t.key ? "text-ink after:absolute after:inset-x-0 after:bottom-1 after:h-px after:bg-ink" : "text-muted"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t) => (
        <div key={t.key} id={`${id}-panel-${t.key}`} role="tabpanel" aria-labelledby={`${id}-tab-${t.key}`} hidden={tab !== t.key} className="relative mt-6">
          <SareeRow id={`${id}-row-${t.key}`} sarees={t.list} showPrices={showPrices} label={t.label} />
          <RowArrows target={`${id}-row-${t.key}`} />
        </div>
      ))}
      <div className="mt-6 flex justify-center md:mt-8">
        <Link href={`/collection?type=${tab}`} className="btn btn-primary btn-compact">
          {en.home.viewAll}
        </Link>
      </div>
    </div>
  );
}
