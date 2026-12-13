"use client";

import { useId, useState } from "react";
import { CheckIcon, ChevronIcon, CloseIcon } from "@/components/Icons";
import { Sheet } from "@/components/Sheet";
import { en } from "@/content/en";
import { chosen, countFor, optionsFor, type FilterKey, type Filters } from "@/lib/filters";
import { optionLabel } from "@/lib/filterLabels";
import type { CardSaree } from "@/lib/types";

const t = en.collection;

/** Filters from the right: one accordion per filter, checkboxes with counts, a live "View n sarees" button. */
export function FilterDrawer({
  open,
  onClose,
  sarees,
  filters,
  keys,
  resultCount,
  onToggle,
  onClear,
}: {
  open: boolean;
  onClose: () => void;
  sarees: CardSaree[];
  filters: Filters;
  keys: FilterKey[];
  resultCount: number;
  onToggle: (key: FilterKey, value: string) => void;
  onClear: () => void;
}) {
  const id = useId();
  // Open the sections that already have a choice, and the first one.
  const [expanded, setExpanded] = useState<Set<FilterKey>>(() => new Set([keys[0], ...keys.filter((k) => chosen(filters, k).length)]));

  return (
    <Sheet open={open} onClose={onClose} side="right" labelledBy={`${id}-title`} className="bg-paper">
      <div className="flex min-h-15 shrink-0 items-center justify-between border-b border-line pl-5 pr-2">
        <h2 id={`${id}-title`} className="text-[24px]">
          {t.filtersTitle}
        </h2>
        <button type="button" onClick={onClose} aria-label={t.closeFilters} className="grid size-11 place-items-center text-ink">
          <CloseIcon size={22} />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {keys.map((key) => {
          const options = key === "available" ? ["1"] : optionsFor(sarees, filters, key).filter((v) => countFor(sarees, filters, key, v) > 0 || chosen(filters, key).includes(v));
          if (!options.length) return null;
          const isOpen = expanded.has(key);
          const picked = chosen(filters, key);
          return (
            <section key={key} className="border-b border-line">
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`${id}-${key}`}
                  onClick={() =>
                    setExpanded((s) => {
                      const next = new Set(s);
                      if (next.has(key)) next.delete(key);
                      else next.add(key);
                      return next;
                    })
                  }
                  className="flex min-h-14 w-full items-center justify-between gap-3 px-5 text-left font-serif text-[19px] font-medium text-heading"
                >
                  <span>
                    {t.filters[key]}
                    {picked.length > 0 && <span className="ml-2 font-sans text-[0.8125rem] font-normal text-muted">({picked.length})</span>}
                  </span>
                  <ChevronIcon size={18} className={`shrink-0 text-muted transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
                </button>
              </h3>
              <ul id={`${id}-${key}`} hidden={!isOpen} className="px-5 pb-3">
                {options.map((value) => {
                  const on = picked.includes(value);
                  const count = countFor(sarees, filters, key, value);
                  return (
                    <li key={value}>
                      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[0.9375rem]">
                        <input type="checkbox" checked={on} onChange={() => onToggle(key, value)} className="peer sr-only" />
                        <span
                          aria-hidden="true"
                          className={`grid size-5 shrink-0 place-items-center rounded-[4px] border transition-colors duration-150 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-zari ${
                            on ? "border-peacock bg-peacock text-on-dark" : "border-ink/40 bg-paper"
                          }`}
                        >
                          {on && <CheckIcon size={14} strokeWidth={2} />}
                        </span>
                        <span className="flex-1">{optionLabel(key, value)}</span>
                        <span className="text-[0.8125rem] lining-nums tabular-nums text-muted">{count}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      <div className="shrink-0 border-t border-line bg-paper px-5 pb-[calc(1rem+var(--safe-bottom))] pt-4">
        <button type="button" onClick={onClose} className="btn btn-sand w-full" aria-live="polite">
          {t.viewResults(resultCount)}
        </button>
        <div className="mt-1 flex justify-center">
          <button type="button" onClick={onClear} className="link inline-flex min-h-11 items-center text-[0.875rem]">
            {t.clearAll}
          </button>
        </div>
      </div>
    </Sheet>
  );
}
