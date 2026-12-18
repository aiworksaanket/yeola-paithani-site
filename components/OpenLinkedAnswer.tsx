"use client";

import { useEffect } from "react";

/** A link such as /story#care opens that answer, not just its closed heading. */
export function OpenLinkedAnswer() {
  useEffect(() => {
    const open = () => {
      const el = document.getElementById(window.location.hash.slice(1));
      if (el instanceof HTMLDetailsElement) el.open = true;
    };
    open();
    // A footer link tapped while already on the page changes the address without a hashchange event.
    let timer = 0;
    const onClick = (e: MouseEvent) => {
      if (!(e.target as Element).closest?.('a[href*="#"]')) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(open, 150);
    };
    window.addEventListener("hashchange", open);
    document.addEventListener("click", onClick);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("hashchange", open);
      document.removeEventListener("click", onClick);
    };
  }, []);
  return null;
}
