"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import type { NavData } from "@/components/Header";
import { CloseIcon, SearchIcon } from "@/components/Icons";
import { Photo } from "@/components/Photo";
import { Sheet } from "@/components/Sheet";
import { en } from "@/content/en";
import { searchSarees } from "@/lib/filters";
import { displayPrice } from "@/lib/format";

const t = en.searchPanel;

/** The typed part in bold. */
function Mark({ text, q }: { text: string; q: string }) {
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0 || !q) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <b className="font-medium">{text.slice(i, i + q.length)}</b>
      {text.slice(i + q.length)}
    </>
  );
}

/**
 * Drops down from the top over the scrim. Suggestions, then two tabs: up to five sarees, or the
 * collections that match. "View all results" goes to /search?q=…
 */
export function SearchPanel({ open, onClose, data }: { open: boolean; onClose: () => void; data: NavData }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<"sarees" | "collections">("sarees");
  const id = useId();
  const query = q.trim();
  const lower = query.toLowerCase();

  const sarees = query ? searchSarees(data.cards, query) : [];
  const terms = query
    ? [...new Set(["Pure Paithani", "Semi Paithani", ...data.colours, ...data.motifs])].filter((v) => v.toLowerCase().includes(lower)).slice(0, 8)
    : [];
  const collections = query
    ? [
        { href: "/edit/bridal", label: "The bridal edit" },
        { href: "/edit/festive", label: "The festive edit" },
        { href: "/collection?type=Pure", label: "Pure Paithani" },
        { href: "/collection?type=Semi", label: "Semi Paithani" },
        ...data.colours.map((c) => ({ href: `/collection?colour=${encodeURIComponent(c)}`, label: c })),
        ...data.motifs.map((m) => ({ href: `/collection?motif=${encodeURIComponent(m)}`, label: m })),
      ].filter((c) => c.label.toLowerCase().includes(lower))
    : [];

  const close = () => onClose();
  const tabClass = (active: boolean) =>
    `relative inline-flex min-h-11 items-center px-1 font-serif text-[19px] font-medium ${active ? "text-ink after:absolute after:inset-x-0 after:bottom-1.5 after:h-px after:bg-ink" : "text-muted"}`;

  return (
    <Sheet open={open} onClose={close} side="top" label={t.title} className="max-h-[88dvh] bg-cream" initialFocus="input">
      <form
        role="search"
        className="page-x flex min-h-[60px] shrink-0 items-center gap-2 border-b border-line"
        onSubmit={(e) => {
          e.preventDefault();
          if (!query) return;
          router.push(`/search?q=${encodeURIComponent(query)}`);
          onClose();
        }}
      >
        <SearchIcon size={20} className="shrink-0 text-muted" />
        <label htmlFor={`${id}-q`} className="sr-only">
          {t.title}
        </label>
        <input
          id={`${id}-q`}
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          spellCheck={false}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t.placeholder}
          className="min-h-11 min-w-0 flex-1 bg-transparent font-serif text-[19px] text-ink placeholder:text-muted focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        <button type="button" onClick={close} aria-label={t.close} className="-mr-2.5 grid size-11 shrink-0 place-items-center text-ink">
          <CloseIcon size={22} />
        </button>
      </form>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-5">
        {!query && <p className="page-x py-5 text-muted">{t.hint}</p>}

        {query && terms.length > 0 && (
          <section aria-labelledby={`${id}-sugg`} className="pt-4">
            <h2 id={`${id}-sugg`} className="page-x font-sans text-[0.75rem] font-medium uppercase tracking-[0.12em] text-muted">
              {t.suggestions}
            </h2>
            <ul className="row-scroll mt-2 gap-2 px-4 md:px-10">
              {terms.map((term) => (
                <li key={term}>
                  <button type="button" onClick={() => setQ(term)} className="chip min-h-11 text-[0.8125rem] font-normal">
                    <Mark text={term} q={query} />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {query && (
          <div className="page-x pt-3">
            <div role="tablist" aria-label={t.title} className="flex gap-6 border-b border-line">
              {(["sarees", "collections"] as const).map((k) => (
                <button
                  key={k}
                  id={`${id}-tab-${k}`}
                  type="button"
                  role="tab"
                  aria-selected={tab === k}
                  aria-controls={`${id}-panel-${k}`}
                  onClick={() => setTab(k)}
                  className={tabClass(tab === k)}
                >
                  {t.tabs[k]}
                </button>
              ))}
            </div>

            <div id={`${id}-panel-sarees`} role="tabpanel" aria-labelledby={`${id}-tab-sarees`} hidden={tab !== "sarees"}>
              {sarees.length ? (
                <ul>
                  {sarees.slice(0, 5).map((s) => (
                    <li key={s.slug}>
                      <Link href={`/s/${s.slug}`} onClick={close} className="flex items-center gap-4 border-b border-line py-3">
                        <span className="w-14 shrink-0">
                          <Photo src={s.photos[0]} alt="" sizes="56px" rounded="sm" />
                        </span>
                        <span className="min-w-0">
                          <span className="clamp-2 font-serif text-[17px] font-medium leading-tight text-heading">
                            <Mark text={s.name} q={query} />
                          </span>
                          <span className="mt-1 block text-[0.8125rem] text-muted">
                            <span translate="no">{s.code}</span> · {displayPrice(s.price, data.showPrices)}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="py-5 text-muted">{t.none(query)}</p>
              )}
            </div>
            <div id={`${id}-panel-collections`} role="tabpanel" aria-labelledby={`${id}-tab-collections`} hidden={tab !== "collections"}>
              {collections.length ? (
                <ul>
                  {collections.map((c) => (
                    <li key={c.href}>
                      <Link href={c.href} onClick={close} className="flex min-h-13 items-center border-b border-line font-serif text-[18px] font-medium text-heading">
                        <Mark text={c.label} q={query} />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="py-5 text-muted">{t.none(query)}</p>
              )}
            </div>

            <Link href={`/search?q=${encodeURIComponent(query)}`} onClick={close} className="btn btn-primary mt-5 w-full rounded-full">
              {t.viewAll}
            </Link>
          </div>
        )}
      </div>
    </Sheet>
  );
}
