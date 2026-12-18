"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { SearchIcon } from "@/components/Icons";
import { SareeGrid } from "@/components/SareeGrid";
import { en } from "@/content/en";
import { searchSarees } from "@/lib/filters";
import type { CardSaree } from "@/lib/types";

const t = en.search;

/** One field over code, name, colour and motif; results as cards. The query is kept in the URL. */
export function SearchView({ sarees, showPrices }: { sarees: CardSaree[]; showPrices: boolean }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const urlQuery = params.get("q") ?? "";
  const [query, setQuery] = useState(urlQuery);
  // Typing here updates the address a moment later. An address that didn't come from typing (a new
  // search from the header, or the back button) replaces what is in the field.
  const [seen, setSeen] = useState(urlQuery);
  const [typed, setTyped] = useState<string[]>([]);
  if (urlQuery !== seen) {
    setSeen(urlQuery);
    const at = typed.lastIndexOf(urlQuery);
    setTyped(at < 0 ? [] : typed.slice(at + 1));
    if (at < 0) setQuery(urlQuery);
  }
  const results = searchSarees(sarees, query);
  const trimmed = query.trim();

  return (
    <>
      <form
        role="search"
        className="page-x"
        onSubmit={(e) => {
          e.preventDefault();
          (document.activeElement as HTMLElement | null)?.blur();
        }}
      >
        <label htmlFor="search-q" className="block text-[0.875rem] font-medium">
          {t.label}
        </label>
        <div className="relative mt-2 max-w-xl">
          <SearchIcon size={20} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input
            id="search-q"
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            spellCheck={false}
            value={query}
            placeholder={t.placeholder}
            onChange={(e) => {
              setQuery(e.target.value);
              const q = e.target.value.trim();
              if (q === query.trim()) return;
              setTyped((list) => [...list, q]);
              router.replace(q ? `${pathname}?q=${encodeURIComponent(q)}` : pathname, { scroll: false });
            }}
            className="block min-h-12 w-full rounded-full border border-line bg-paper pl-11 pr-4 text-base placeholder:text-muted focus:border-peacock focus-visible:outline-2 focus-visible:outline-offset-0"
          />
        </div>
      </form>

      <div className="page-x mt-8">
        <p aria-live="polite" className="text-muted">
          {trimmed ? (results.length ? t.results(results.length, trimmed) : t.none(trimmed)) : t.hint}
        </p>
        {results.length > 0 && (
          <div className="mt-8">
            <SareeGrid sarees={results} showPrices={showPrices} label={t.title} />
          </div>
        )}
      </div>
    </>
  );
}
