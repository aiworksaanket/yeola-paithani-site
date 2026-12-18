"use client";

import Link from "next/link";
import { useState } from "react";
import { admin } from "@/content/admin";

/** "Saved, live now", with the saree's page link to open or share on WhatsApp or Instagram. */
export function SavedBanner({ path, hidden }: { path: string; hidden: boolean }) {
  const [copied, setCopied] = useState(false);
  const t = admin.form;
  return (
    <div role="status" className="mt-4 rounded-[var(--radius-card)] bg-peacock p-4 text-on-dark">
      <p className="font-serif text-[20px]">✓ {t.saved}</p>
      {!hidden && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Link prefetch={false} href={path} target="_blank" className="btn btn-pill btn-pill-light">{t.viewOnSite}</Link>
          <button
            type="button"
            className="btn btn-pill btn-pill-light"
            onClick={async () => {
              const url = new URL(path, window.location.origin).toString();
              try {
                if (navigator.share) return void (await navigator.share({ url }));
                await navigator.clipboard.writeText(url);
                setCopied(true);
              } catch {
                // The share sheet was closed; nothing to do.
              }
            }}
          >
            {copied ? t.copied : t.copyLink}
          </button>
        </div>
      )}
    </div>
  );
}
