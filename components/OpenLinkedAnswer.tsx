"use client";

import { useEffect } from "react";

function openAnswer(hash: string) {
  const el = document.getElementById(hash.slice(1));
  if (el instanceof HTMLDetailsElement) el.open = true;
}

/** A link such as /story#care opens that answer, not just its closed heading. */
export function OpenLinkedAnswer() {
  useEffect(() => {
    const fromAddress = () => openAnswer(window.location.hash);
    // A footer link tapped while already on this page: opened from the link itself, because the
    // address changes a moment later and without a hashchange event.
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.<HTMLAnchorElement>("a[href]");
      if (link?.hash && link.pathname === window.location.pathname) openAnswer(link.hash);
    };
    fromAddress();
    window.addEventListener("hashchange", fromAddress);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("hashchange", fromAddress);
      document.removeEventListener("click", onClick, true);
    };
  }, []);
  return null;
}
