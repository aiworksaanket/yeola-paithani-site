"use client";

import { Children, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/Icons";
import { en } from "@/content/en";

/**
 * Slides that swipe with native scroll snap, dots under them, and small arrows on desktop.
 * Never moves by itself. The dots have a 44 px hit area around a 8 px mark.
 */
export function Slides({
  label,
  children,
  arrows = false,
  light = false,
  dotsInside = false,
  className = "",
  slideClassName = "",
}: {
  label: string;
  children: ReactNode;
  arrows?: boolean;
  /** Cream dots, for dark sections. */
  light?: boolean;
  /** Cream dots laid over the bottom of the slides (the hero), instead of under them. */
  dotsInside?: boolean;
  className?: string;
  slideClassName?: string;
}) {
  const slides = Children.toArray(children);
  const n = slides.length;
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const id = useId();

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
      },
      { root: el, threshold: 0.6 },
    );
    for (const child of el.children) io.observe(child);
    return () => io.disconnect();
  }, [n]);

  function go(i: number) {
    const el = track.current;
    if (!el) return;
    const target = Math.max(0, Math.min(n - 1, i));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: target * el.clientWidth, behavior: reduce ? "auto" : "smooth" });
  }

  const dot = light || dotsInside ? ["bg-on-dark", "bg-on-dark/45"] : ["bg-ink", "bg-line"];
  const arrow = "absolute top-1/2 z-10 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-paper/90 text-ink transition-colors hover:bg-paper md:grid";

  const dots =
    n > 1 ? (
        <div className={dotsInside ? "absolute inset-x-0 bottom-0 flex justify-center" : "mt-1 flex justify-center"}>
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-controls={id}
              aria-label={en.home.goToSlide(i + 1, n)}
              aria-current={i === active ? "true" : undefined}
              onClick={() => go(i)}
              className="grid size-11 place-items-center"
            >
              <span className={`block size-2 rounded-full transition-colors duration-200 ${i === active ? dot[0] : dot[1]}`} />
            </button>
          ))}
        </div>
    ) : null;

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label} className={className}>
      <div className="relative">
        <div
          ref={track}
          id={id}
          className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(active + 1);
            if (e.key === "ArrowLeft") go(active - 1);
          }}
        >
          {slides.map((slide, i) => (
            <div
              key={i}
              data-index={i}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} / ${n}`}
              className={`w-full shrink-0 snap-start snap-always ${slideClassName}`}
              inert={i !== active}
            >
              {slide}
            </div>
          ))}
        </div>
        {dotsInside && dots}
        {arrows && n > 1 && (
          <>
            <button type="button" aria-controls={id} aria-label={en.home.prevSlide} onClick={() => go(active - 1)} disabled={active === 0} className={`${arrow} left-4 disabled:opacity-0`}>
              <ChevronLeftIcon size={20} />
            </button>
            <button type="button" aria-controls={id} aria-label={en.home.nextSlide} onClick={() => go(active + 1)} disabled={active === n - 1} className={`${arrow} right-4 disabled:opacity-0`}>
              <ChevronRightIcon size={20} />
            </button>
          </>
        )}
      </div>
      {!dotsInside && dots}
    </div>
  );
}
