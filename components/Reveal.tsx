"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Sections and cards marked `reveal` rise gently into place as they scroll into view.
 * Only things that start below the fold are hidden, so nothing on the first screen waits, the
 * hero included. Without JavaScript, or with reduced motion, everything simply shows.
 */
export function RevealOnScroll() {
  const pathname = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        let order = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          // Things arriving together come in one after another, a beat apart.
          el.style.setProperty("--reveal-delay", `${Math.min(order++, 6) * 40}ms`);
          el.dataset.reveal = "in";
          observer.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -6% 0px" },
    );
    const fold = window.innerHeight * 0.94;
    for (const el of document.querySelectorAll<HTMLElement>(".reveal:not([data-reveal])")) {
      if (el.getBoundingClientRect().top < fold) continue;
      el.dataset.reveal = "out";
      observer.observe(el);
    }
    return () => observer.disconnect();
  }, [pathname]);
  return null;
}
