/**
 * Collection filters and sorting, kept in the URL query so a filtered view can be linked from an ad:
 * /collection?type=Pure&price=10-20. A filter can hold several values, comma-separated
 * (?colour=Wine,Purple): any of them matches. Different filters must all match.
 */
import type { CardSaree } from "@/lib/types";

export type FilterKey = "type" | "colour" | "motif" | "price" | "occasion" | "available";
export type Filters = Partial<Record<FilterKey, string>>;

export const FILTER_KEYS: FilterKey[] = ["type", "colour", "motif", "price", "occasion", "available"];

export const PRICE_BANDS = [
  { id: "5-10", min: 5000, max: 10000 },
  { id: "10-20", min: 10000, max: 20000 },
  { id: "20-30", min: 20000, max: 30000 },
  { id: "30+", min: 30000, max: Infinity },
] as const;

export const SORTS = ["featured", "newest", "price-asc", "price-desc"] as const;
export type Sort = (typeof SORTS)[number];

/**
 * Bands read as labelled: "₹5k to 10k" includes both ends, later bands start just above
 * the previous one, and "Above ₹30k" means more than ₹30,000.
 */
export function priceBand(price: number): string | null {
  const band = PRICE_BANDS.find((b, i) => (i === 0 ? price >= b.min : price > b.min) && price <= b.max);
  return band ? band.id : null;
}

/** The values a saree has for one filter (occasions can be several). */
function valuesOf(saree: CardSaree, key: FilterKey): string[] {
  switch (key) {
    case "type":
      return [saree.type];
    case "colour":
      return [saree.colour];
    case "motif":
      return [saree.motif];
    case "price": {
      const band = priceBand(saree.price);
      return band ? [band] : [];
    }
    case "occasion":
      return saree.occasions ?? [];
    case "available":
      return saree.status === "Sold" ? [] : ["1"];
  }
}

/** The chosen values of one filter, as a list. */
export function chosen(filters: Filters, key: FilterKey): string[] {
  return (filters[key] ?? "").split(",").filter(Boolean);
}

/** Add or remove one value of a filter. */
export function toggleValue(filters: Filters, key: FilterKey, value: string): Filters {
  const now = chosen(filters, key);
  const next = now.includes(value) ? now.filter((v) => v !== value) : [...now, value];
  return { ...filters, [key]: next.length ? next.join(",") : undefined };
}

export function parseFilters(params: URLSearchParams): Filters {
  const filters: Filters = {};
  for (const key of FILTER_KEYS) {
    const value = params.get(key);
    if (value) filters[key] = value;
  }
  return filters;
}

export function parseSort(params: URLSearchParams): Sort {
  const value = params.get("sort");
  return (SORTS as readonly string[]).includes(value ?? "") ? (value as Sort) : "featured";
}

export function filtersToQuery(filters: Filters, base?: URLSearchParams, sort?: Sort): string {
  const params = new URLSearchParams(base);
  for (const key of FILTER_KEYS) {
    const value = filters[key];
    if (value) params.set(key, value);
    else params.delete(key);
  }
  if (sort !== undefined) {
    if (sort === "featured") params.delete("sort");
    else params.set("sort", sort);
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function activeCount(filters: Filters): number {
  return FILTER_KEYS.reduce((n, key) => n + chosen(filters, key).length, 0);
}

function matches(saree: CardSaree, filters: Filters, skip?: FilterKey): boolean {
  return FILTER_KEYS.every((key) => {
    if (key === skip) return true;
    const want = chosen(filters, key);
    if (!want.length) return true;
    const has = valuesOf(saree, key);
    return want.some((w) => has.includes(w));
  });
}

/** Sold sarees always go to the end; otherwise the chosen order (the sheet's own order for Featured). */
export function sortForDisplay<T extends CardSaree>(sarees: T[], sort: Sort = "featured"): T[] {
  const sold = (s: T) => Number(s.status === "Sold");
  return [...sarees].sort((a, b) => {
    const bySold = sold(a) - sold(b);
    if (bySold) return bySold;
    switch (sort) {
      case "newest":
        return Number(b.isNew) - Number(a.isNew);
      case "price-asc":
        return a.price - b.price;
      case "price-desc":
        return b.price - a.price;
      default:
        return 0;
    }
  });
}

export function applyFilters<T extends CardSaree>(sarees: T[], filters: Filters, sort: Sort = "featured"): T[] {
  return sortForDisplay(
    sarees.filter((s) => matches(s, filters)),
    sort,
  );
}

/**
 * The choices to show for one filter: only values that would return at least one saree
 * given the other filters already chosen. Chosen values always stay visible.
 */
export function optionsFor(sarees: CardSaree[], filters: Filters, key: FilterKey): string[] {
  const seen = new Set<string>();
  for (const saree of sarees) {
    if (!matches(saree, filters, key)) continue;
    for (const value of valuesOf(saree, key)) seen.add(value);
  }
  for (const value of chosen(filters, key)) seen.add(value);
  const values = [...seen];
  if (key === "price") {
    const order: string[] = PRICE_BANDS.map((b) => b.id);
    return values.filter((v) => order.includes(v)).sort((a, b) => order.indexOf(a) - order.indexOf(b));
  }
  if (key === "type") return values.sort(); // Pure, Semi
  return values.sort((a, b) => a.localeCompare(b));
}

/** How many sarees one option would show, with the other filters as they are. */
export function countFor(sarees: CardSaree[], filters: Filters, key: FilterKey, value: string): number {
  return sarees.filter((s) => matches(s, filters, key) && valuesOf(s, key).includes(value)).length;
}

/** Search over code, name, colour and motif. Every word must match somewhere. */
export function searchSarees<T extends CardSaree>(sarees: T[], query: string): T[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return sortForDisplay(
    sarees.filter((s) => {
      const hay = `${s.code} ${s.name} ${s.colour} ${s.motif}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    }),
  );
}

/** Distinct colours and motifs that have sarees, for the menu and search. */
export function facets(sarees: CardSaree[]) {
  const uniq = (list: string[]) => [...new Set(list)].sort((a, b) => a.localeCompare(b));
  return {
    colours: uniq(sarees.map((s) => s.colour)),
    motifs: uniq(sarees.map((s) => s.motif)),
  };
}
