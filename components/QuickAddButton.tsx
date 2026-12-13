"use client";

import { useState } from "react";
import { CheckIcon, PlusIcon } from "@/components/Icons";
import { en } from "@/content/en";
import { toggleShortlist, useShortlist } from "@/lib/shortlist";
import type { Saree } from "@/lib/types";

/**
 * The small square button in the bottom corner of each card photo: a peacock square with a sand
 * "+" that adds the saree to the shortlist, and a tick once it's there. A 32 px mark inside a
 * 44 px tap area. Sold sarees get no button.
 */
export function QuickAddButton({ saree, className = "" }: { saree: Pick<Saree, "slug" | "name" | "status">; className?: string }) {
  const list = useShortlist();
  const [popKey, setPopKey] = useState(0);
  const saved = !!list?.includes(saree.slug);
  if (saree.status === "Sold" && !saved) return null;

  const Icon = saved ? CheckIcon : PlusIcon;
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? en.heart.remove(saree.name) : en.heart.add(saree.name)}
      onClick={() => {
        if (toggleShortlist(saree.slug)) setPopKey((k) => k + 1);
      }}
      className={`grid size-11 place-items-center transition-transform duration-100 active:scale-90 ${className}`}
    >
      <span className={`grid size-8 place-items-center rounded-[6px] transition-colors duration-200 ${saved ? "bg-zari text-paper" : "bg-peacock text-sand"}`}>
        <Icon key={popKey} size={18} strokeWidth={1.5} style={popKey ? { animation: "heart-pop 220ms var(--ease-out-quiet)" } : undefined} />
      </span>
    </button>
  );
}
