"use client";

import { ArrowLeftIcon, ArrowRightIcon } from "@/components/Icons";
import { en } from "@/content/en";

/** Round previous and next arrows for a sideways row, desktop only. Phones swipe. */
export function RowArrows({ target, label = en.home.nextCards, light = false }: { target: string; label?: string; light?: boolean }) {
  function go(dir: 1 | -1) {
    const row = document.getElementById(target);
    if (!row) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollBy({ left: dir * row.clientWidth * 0.75, behavior: reduce ? "auto" : "smooth" });
  }
  const btn = `pointer-events-auto grid size-11 place-items-center rounded-full border transition-colors duration-200 ${
    light ? "border-on-dark/60 bg-wine text-on-dark hover:bg-on-dark hover:text-wine" : "border-line bg-paper text-ink hover:border-ink"
  }`;
  return (
    <div className="pointer-events-none absolute inset-x-0 top-[38%] hidden -translate-y-1/2 justify-between px-3 md:flex">
      <button type="button" aria-controls={target} aria-label={en.home.prevCards} onClick={() => go(-1)} className={btn}>
        <ArrowLeftIcon size={18} />
      </button>
      <button type="button" aria-controls={target} aria-label={label} onClick={() => go(1)} className={btn}>
        <ArrowRightIcon size={18} />
      </button>
    </div>
  );
}
