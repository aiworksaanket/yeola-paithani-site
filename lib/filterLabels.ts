import { en } from "@/content/en";
import type { FilterKey } from "@/lib/filters";

const t = en.collection;

/** How a filter value reads in chips and the filter drawer. */
export function optionLabel(key: FilterKey, value: string) {
  if (key === "price") return t.priceBands[value] ?? value;
  if (key === "type") return `${value} Paithani`;
  if (key === "available") return t.hideSold;
  return value;
}
