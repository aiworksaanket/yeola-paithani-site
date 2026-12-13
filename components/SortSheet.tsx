"use client";

import { useId } from "react";
import { CheckIcon, CloseIcon } from "@/components/Icons";
import { GrabHandle, Sheet } from "@/components/Sheet";
import { en } from "@/content/en";
import { SORTS, type Sort } from "@/lib/filters";

const t = en.collection;

/** Sort from the bottom: four options; choosing one applies it and closes the sheet. */
export function SortSheet({ open, onClose, sort, onChoose }: { open: boolean; onClose: () => void; sort: Sort; onChoose: (s: Sort) => void }) {
  const id = useId();
  return (
    <Sheet open={open} onClose={onClose} side="bottom" labelledBy={`${id}-title`} className="bg-paper">
      <GrabHandle />
      <div className="grid grid-cols-[2.75rem_1fr_2.75rem] items-center border-b border-line px-2 pb-1">
        <span />
        <h2 id={`${id}-title`} className="text-center text-[22px]">
          {t.sortBy}
        </h2>
        <button type="button" onClick={onClose} aria-label={t.closeSort} className="grid size-11 place-items-center text-ink">
          <CloseIcon size={20} />
        </button>
      </div>
      <div role="radiogroup" aria-labelledby={`${id}-title`} className="overflow-y-auto px-5 py-2">
        {SORTS.map((s) => (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={sort === s}
            data-autofocus={sort === s ? "" : undefined}
            onClick={() => {
              onChoose(s);
              onClose();
            }}
            className={`flex min-h-13 w-full items-center justify-between border-b border-line text-left text-[0.9375rem] last:border-0 ${sort === s ? "font-medium text-ink" : "text-muted"}`}
          >
            {t.sorts[s]}
            {sort === s && <CheckIcon size={18} />}
          </button>
        ))}
      </div>
    </Sheet>
  );
}
