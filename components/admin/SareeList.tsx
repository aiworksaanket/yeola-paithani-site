"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useOptimistic, useState, useTransition } from "react";
import { setSareeStatus } from "@/app/admin/actions";
import { admin } from "@/content/admin";
import { attempt } from "@/lib/attempt";
import { rupees } from "@/lib/format";
import type { SareeStatus } from "@/lib/types";

export type ListSaree = {
  code: string;
  name: string;
  colour: string;
  price: number;
  status: SareeStatus;
  hidden: boolean;
  cover: string | null;
};

const t = admin.list;
const FILTERS = ["All", "Available", "Reserved", "Sold", "Hidden"];
const DOT: Record<string, string> = { Available: "bg-[#3d7a5a]", Reserved: "bg-zari", Sold: "bg-wine", Hidden: "bg-muted" };

/** Search, filter by status, and one tap to mark a saree Sold (or Available again). */
export function SareeList({ sarees: saved, initialShow }: { sarees: ListSaree[]; initialShow: string }) {
  // A tap shows at once; the saved list comes back with the answer and takes over.
  const [sarees, setStatus] = useOptimistic(saved, (all, change: Pick<ListSaree, "code" | "status">) =>
    all.map((x) => (x.code === change.code ? { ...x, ...change } : x)),
  );
  const [query, setQuery] = useState("");
  const [show, setShow] = useState(FILTERS.includes(initialShow) ? initialShow : "All");
  const [notice, setNotice] = useState("");
  const [pending, start] = useTransition();

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sarees.filter((s) => {
      const state = s.hidden ? "Hidden" : s.status;
      if (show !== "All" && state !== show) return false;
      return !q || `${s.code} ${s.name} ${s.colour}`.toLowerCase().includes(q);
    });
  }, [sarees, query, show]);

  const toggleSold = (s: ListSaree) => {
    const next: SareeStatus = s.status === "Sold" ? "Available" : "Sold";
    start(async () => {
      setStatus({ code: s.code, status: next });
      const r = await attempt(() => setSareeStatus(s.code, next));
      setNotice(r?.ok ? t.changed(s.code, admin.status[next]) : admin.form.errors.save);
    });
  };

  return (
    <div className="mt-4">
      <label htmlFor="q" className="sr-only">{t.search}</label>
      <input id="q" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.search} className="field" />
      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={show === f}
            onClick={() => setShow(f)}
            className={`min-h-11 shrink-0 rounded-full border px-4 text-[14px] ${show === f ? "border-peacock bg-peacock text-on-dark" : "border-line bg-paper"}`}
          >
            {f === "All" ? t.all : admin.status[f]}
          </button>
        ))}
      </div>
      <p role="status" aria-live="polite" className="min-h-6 pt-2 text-[14px] text-peacock">{notice}</p>
      {shown.length === 0 ? (
        <p className="py-10 text-center text-muted">{sarees.length ? t.noMatch : t.none}</p>
      ) : (
        <ul className="grid grid-cols-1 gap-3">
          {shown.map((s) => {
            const state = s.hidden ? "Hidden" : s.status;
            return (
              <li key={s.code} className="flex min-w-0 items-center gap-3 rounded-[var(--radius-card)] border border-line bg-paper p-2.5">
                <Link prefetch={false} href={`/admin/sarees/${s.code.toLowerCase()}`} className="flex min-w-0 flex-1 items-center gap-3">
                  <span className="relative block h-[84px] w-[67px] shrink-0 overflow-hidden rounded-[8px] bg-sand/50">
                    {s.cover && <Image src={s.cover} alt="" fill sizes="67px" className="object-cover" />}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-serif text-[17px] text-heading">{s.name}</span>
                    <span className="mt-0.5 block text-[13px] text-muted" translate="no">{s.code} · {rupees(s.price)}</span>
                    <span className="mt-1 flex items-center gap-1.5 text-[13px]">
                      <span className={`status-dot ${DOT[state]}`} aria-hidden="true" />
                      {admin.status[state]}
                    </span>
                  </span>
                </Link>
                {!s.hidden && (
                  <button
                    type="button"
                    onClick={() => toggleSold(s)}
                    disabled={pending}
                    className={`min-h-12 shrink-0 rounded-[12px] px-3 text-[13px] font-medium ${s.status === "Sold" ? "border border-line" : "bg-wine text-on-dark"}`}
                  >
                    {s.status === "Sold" ? t.markAvailable : t.markSold}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
