"use client";

import { useEffect } from "react";
import { en } from "@/content/en";

/** Shown in place of a page that couldn't load, with a way to try again. */
export function ErrorBody({ error, retry }: { error: unknown; retry: () => void }) {
  const t = en.error;
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="page-x py-20 text-center md:py-28">
      <h1 className="display text-balance">{t.title}</h1>
      <p className="measure mx-auto mt-4 text-muted">{t.text}</p>
      <button type="button" onClick={() => retry()} className="btn btn-primary mt-8">
        {t.retry}
      </button>
    </div>
  );
}
