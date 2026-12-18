"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CheckIcon, ChevronIcon, CloseIcon, SlidersIcon } from "@/components/Icons";
import { SareeGrid } from "@/components/SareeGrid";
import { en } from "@/content/en";
import {
  activeCount,
  applyFilters,
  chosen,
  FILTER_KEYS,
  filtersToQuery,
  parseFilters,
  parseSort,
  SORTS,
  toggleValue,
  type FilterKey,
  type Filters,
  type Sort,
} from "@/lib/filters";
import { optionLabel } from "@/lib/filterLabels";
import type { CardSaree } from "@/lib/types";

// The drawer and the sheet load their code the first time they are opened.
const FilterDrawer = dynamic(() => import("@/components/FilterDrawer").then((m) => m.FilterDrawer), { ssr: false });
const SortSheet = dynamic(() => import("@/components/SortSheet").then((m) => m.SortSheet), { ssr: false });

const t = en.collection;

/** The sticky Filter and Sort bar, the chips for active filters, and the grid. Filters and sort live in the URL. */
export function CollectionView({
  sarees,
  showPrices,
  keys = FILTER_KEYS,
  label = t.title,
}: {
  sarees: CardSaree[];
  showPrices: boolean;
  /** Which filters to offer (edit pages leave out Occasion). */
  keys?: FilterKey[];
  label?: string;
}) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const search = new URLSearchParams(params.toString());
  const filters = parseFilters(search);
  const sort = parseSort(search);
  const [panel, setPanel] = useState<"filter" | "sort" | null>(null);
  const [loaded, setLoaded] = useState({ filter: false, sort: false });
  const [dropdown, setDropdown] = useState(false);
  const sortBtn = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  const results = applyFilters(sarees, filters, sort);
  const n = activeCount(filters);

  function go(next: Filters, nextSort: Sort = sort) {
    router.replace(`${pathname}${filtersToQuery(next, new URLSearchParams(params.toString()), nextSort)}`, { scroll: false });
  }
  function clearAll() {
    const next: Filters = {};
    go(next);
  }
  function openPanel(which: "filter" | "sort") {
    // Desktop: sort is a small dropdown under the button; phones get the bottom sheet.
    if (which === "sort" && window.matchMedia("(min-width: 48rem)").matches) {
      setDropdown((d) => !d);
      return;
    }
    setLoaded((l) => ({ ...l, [which]: true }));
    setPanel(which);
  }

  // Close the desktop dropdown on Escape or a click elsewhere.
  useEffect(() => {
    if (!dropdown) return;
    const onDown = (e: PointerEvent) => {
      if (!menu.current?.contains(e.target as Node) && !sortBtn.current?.contains(e.target as Node)) setDropdown(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDropdown(false);
        sortBtn.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    menu.current?.querySelector<HTMLElement>("[aria-checked='true']")?.focus();
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [dropdown]);

  const chips = keys.flatMap((key) => chosen(filters, key).map((value) => ({ key, value })));
  const half = "flex min-h-12 flex-1 items-center justify-center gap-2 text-[0.8125rem] font-medium uppercase tracking-[0.12em] text-ink";

  return (
    <>
      <div className="filter-bar sticky z-30 border-y border-line bg-cream">
        <div className="page-x relative flex">
          <button type="button" aria-haspopup="dialog" aria-expanded={panel === "filter"} onClick={() => openPanel("filter")} className={half}>
            <SlidersIcon size={18} />
            {t.filterCount(n)}
          </button>
          <span className="my-3 w-px bg-line" aria-hidden="true" />
          <button
            ref={sortBtn}
            type="button"
            aria-haspopup={true}
            aria-expanded={panel === "sort" || dropdown}
            onClick={() => openPanel("sort")}
            className={half}
          >
            {t.sortBy}
            <span className="hidden normal-case tracking-normal text-muted md:inline">· {t.sorts[sort]}</span>
            <ChevronIcon size={16} className={`transition-transform duration-200 ${dropdown ? "rotate-180" : ""}`} />
          </button>
          {dropdown && (
            <div ref={menu} role="menu" aria-label={t.sortBy} className="fade-in absolute right-10 top-full z-40 mt-1 w-64 rounded-[var(--radius-card)] border border-line bg-paper py-2 shadow-[0_8px_24px_rgb(26_42_34/0.1)]">
              {SORTS.map((s) => (
                <button
                  key={s}
                  type="button"
                  role="menuitemradio"
                  aria-checked={sort === s}
                  onClick={() => {
                    go(filters, s);
                    setDropdown(false);
                    sortBtn.current?.focus();
                  }}
                  className={`flex min-h-11 w-full items-center justify-between px-4 text-left text-[0.9375rem] hover:bg-cream ${sort === s ? "text-ink" : "text-muted"}`}
                >
                  {t.sorts[s]}
                  {sort === s && <CheckIcon size={18} />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {chips.length > 0 && (
        <div className="page-x mt-4">
          <ul aria-label={t.activeLabel} className="flex flex-wrap items-center gap-2">
            {chips.map(({ key, value }) => (
              <li key={`${key}-${value}`}>
                <button
                  type="button"
                  onClick={() => go(toggleValue(filters, key, value))}
                  aria-label={t.removeFilter(optionLabel(key, value))}
                  className="chip min-h-11 gap-1.5 pr-2 text-[0.8125rem] active:scale-[0.98]"
                >
                  {optionLabel(key, value)}
                  <CloseIcon size={14} />
                </button>
              </li>
            ))}
            <li>
              <button type="button" onClick={clearAll} className="link inline-flex min-h-11 items-center px-2 text-[0.875rem]">
                {t.clearAll}
              </button>
            </li>
          </ul>
        </div>
      )}

      <div className="page-x mt-6">
        <p aria-live="polite" className="sr-only">
          {t.count(results.length)}
        </p>
        {results.length ? (
          <SareeGrid sarees={results} showPrices={showPrices} label={label} eagerFirst />
        ) : (
          <div className="py-16 text-center">
            <p className="mx-auto max-w-md">{sarees.length ? t.empty : t.noneYet}</p>
            {sarees.length > 0 && (
              <Link href={pathname} replace scroll={false} className="btn btn-pill mt-5">
                {t.clear}
              </Link>
            )}
          </div>
        )}
      </div>

      {loaded.filter && (
        <FilterDrawer
          open={panel === "filter"}
          onClose={() => setPanel(null)}
          sarees={sarees}
          filters={filters}
          keys={keys}
          resultCount={results.length}
          onToggle={(key, value) => go(toggleValue(filters, key, value))}
          onClear={clearAll}
        />
      )}
      {loaded.sort && <SortSheet open={panel === "sort"} onClose={() => setPanel(null)} sort={sort} onChoose={(s) => go(filters, s)} />}
    </>
  );
}

/** The bar's frame before the page is live, so the grid doesn't move when it arrives. */
export function CollectionBarPlaceholder() {
  return (
    <div className="filter-bar sticky z-30 border-y border-line bg-cream" aria-hidden="true">
      <div className="page-x flex">
        <span className="flex min-h-12 flex-1 items-center justify-center gap-2 text-[0.8125rem] font-medium uppercase tracking-[0.12em] text-ink">
          <SlidersIcon size={18} />
          {t.filter}
        </span>
        <span className="my-3 w-px bg-line" />
        <span className="flex min-h-12 flex-1 items-center justify-center gap-2 text-[0.8125rem] font-medium uppercase tracking-[0.12em] text-ink">
          {t.sortBy}
          <ChevronIcon size={16} />
        </span>
      </div>
    </div>
  );
}
