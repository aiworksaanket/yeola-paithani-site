"use client";

import Link from "next/link";
import { useState } from "react";
import { CloseIcon, HeartIcon, WhatsAppIcon } from "@/components/Icons";
import { StatusLabel } from "@/components/Labels";
import { Photo } from "@/components/Photo";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { en } from "@/content/en";
import { displayPrice } from "@/lib/format";
import { removeFromShortlist, restoreShortlist, useShortlist } from "@/lib/shortlist";
import type { CardSaree } from "@/lib/types";

const t = en.shortlist;

function Field({
  id,
  label,
  value,
  onChange,
  placeholder,
  autoComplete,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  autoComplete?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-[0.875rem] font-medium">
        {label}
      </label>
      <input
        id={id}
        name={id}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        maxLength={60}
        className="mt-1.5 block min-h-12 w-full scroll-mb-28 rounded-[var(--radius-btn)] border border-line bg-paper px-3.5 text-base placeholder:text-muted focus:border-peacock focus-visible:outline-2 focus-visible:outline-offset-0"
      />
    </div>
  );
}

export function ShortlistView({ sarees, showPrices }: { sarees: CardSaree[]; showPrices: boolean }) {
  const slugs = useShortlist();
  const [name, setName] = useState("");
  const [undo, setUndo] = useState<{ name: string; before: string[] } | null>(null);
  const [city, setCity] = useState("");
  const [event, setEvent] = useState("");

  // Not read yet (first paint): keep the space quiet rather than flash the empty message.
  if (slugs === null) return <div className="page-x min-h-64" aria-busy="true" />;


  // Keep the shopper's order; drop codes no longer in the catalog.
  const chosen = slugs.map((slug) => sarees.find((s) => s.slug === slug)).filter((s): s is CardSaree => !!s);

  // Removing is one tap, so it can be undone: the line below stays until the next change.
  const undoLine = (
    <p aria-live="polite" className="min-h-6 text-ink">
      {undo && (
        <>
          {t.removed(undo.name)}{" "}
          <button
            type="button"
            className="link inline-flex min-h-11 cursor-pointer items-center"
            onClick={() => {
              restoreShortlist(undo.before);
              setUndo(null);
            }}
          >
            {t.undo}
          </button>
        </>
      )}
    </p>
  );

  if (!chosen.length) {
    return (
      <div className="page-x fade-in py-8 text-center">
        {undo && <div className="mb-6">{undoLine}</div>}
        <HeartIcon size={44} strokeWidth={1.1} className="mx-auto text-zari" />
        <p className="mx-auto mt-4 max-w-sm text-[1.0625rem]">{t.emptyLine}</p>
        <Link href="/collection" className="btn btn-primary btn-compact mt-6">
          {t.emptyLink}
        </Link>
      </div>
    );
  }

  return (
    <div className="shortlist page-x md:grid md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-12 lg:gap-20">
      <div>
        <p className="mb-1 text-[0.875rem] text-muted md:text-left">{t.count(chosen.length)}</p>
        <div className="mb-2">{undoLine}</div>
        <ul className="grid gap-3">
          {chosen.map((s) => (
            <li key={s.slug} className="grid grid-cols-[72px_1fr_auto] items-center gap-4 rounded-[var(--radius-card)] border border-line bg-paper p-3">
              <Link href={`/s/${s.slug}`} tabIndex={-1} aria-hidden="true">
                <Photo src={s.photos[0]} alt="" sizes="72px" rounded="sm" />
              </Link>
              <div className="min-w-0">
                <h2 className="clamp-2 text-[19px] leading-tight">
                  <Link href={`/s/${s.slug}`} className="hover:underline">
                    {s.name}
                  </Link>
                </h2>
                <p className="mt-1 text-[0.75rem] tracking-[0.04em] text-muted">
                  {en.labels[s.type]} · <span translate="no">{s.code}</span>
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-serif text-[17px] font-medium lining-nums tabular-nums text-heading">{displayPrice(s.price, showPrices)}</span>
                  <StatusLabel status={s.status} />
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setUndo({ name: s.name, before: slugs });
                  removeFromShortlist(s.slug);
                }}
                aria-label={t.remove(s.name)}
                className="-mr-1 grid size-11 place-items-center self-start rounded-full text-ink active:scale-95"
              >
                <CloseIcon size={20} />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <form className="mt-10 md:mt-0" onSubmit={(e) => e.preventDefault()} aria-labelledby="details-title">
        <h2 id="details-title" className="text-[26px] md:text-[30px]">
          {t.fieldsTitle}
        </h2>
        <p className="mt-1 text-muted">{t.fieldsHint}</p>
        <div className="mt-6 grid gap-5">
          <Field id="shopper-name" label={t.name} value={name} onChange={setName} autoComplete="given-name" />
          <Field id="shopper-city" label={t.city} value={city} onChange={setCity} autoComplete="address-level2" />
          <Field id="shopper-event" label={t.event} value={event} onChange={setEvent} placeholder={t.eventPlaceholder} autoComplete="off" />
        </div>
        <p className="mt-6 text-[0.875rem] text-muted">{t.sendNote}</p>
      </form>

      {/* Sticky at the bottom on phones; while a field has focus it drops back into the page, so the keyboard never hides it. */}
      <div className="send-bar sticky bottom-0 z-30 -mx-4 mt-6 border-t border-line bg-cream px-4 pb-[calc(0.75rem+var(--safe-bottom))] pt-3 md:static md:col-start-2 md:mx-0 md:mt-4 md:border-0 md:bg-transparent md:p-0">
        <WhatsAppLink intent={{ type: "shortlist", sarees: chosen, details: { name, city, event } }} className="btn btn-primary w-full">
          <WhatsAppIcon size={19} />
          {t.send}
        </WhatsAppLink>
      </div>
    </div>
  );
}
