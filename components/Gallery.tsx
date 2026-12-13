"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { PlayIcon, ZoomIcon } from "@/components/Icons";
import { Photo } from "@/components/Photo";
import { Placeholder } from "@/components/Placeholder";
import { en } from "@/content/en";
import type { Saree } from "@/lib/types";

// The full-screen viewer loads its code on first open.
const ZoomViewer = dynamic(() => import("@/components/ZoomViewer").then((m) => m.ZoomViewer), { ssr: false });

type Slide = { kind: "photo"; src: string; alt: string } | { kind: "video"; src: string; poster?: string };

const SIZES = "(min-width: 80rem) 640px, (min-width: 48rem) 48vw, 100vw";

/**
 * Phones: full-bleed swipeable photos (scroll snap, no autoplay), dots, then square thumbnails.
 * Desktop: every photo stacked down the page, with a sticky column of thumbnails on the left that
 * scroll to each one. A round button at the top right opens the zoom viewer. The drape video, when
 * there is one, is the last slide and plays only when tapped.
 */
export function Gallery({ saree }: { saree: Saree }) {
  const slides: Slide[] = saree.photos.map((src, i) => ({
    kind: "photo",
    src,
    alt: en.photo.sareeAlt(saree.name, en.photo.views[i] ?? `photo ${i + 1}`),
  }));
  if (saree.video) slides.push({ kind: "video", src: saree.video, poster: saree.photos[0] });
  const photos = slides.filter((s): s is Extract<Slide, { kind: "photo" }> => s.kind === "photo");

  const track = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(0);
  const [zoom, setZoom] = useState<number | null>(null);
  const [zoomLoaded, setZoomLoaded] = useState(false);
  // Only the first photo loads with the page; the others (and the thumbnails) wait until the page
  // has loaded, so nothing competes with the first photo on a slow phone connection.
  const [rest, setRest] = useState(false);
  useEffect(() => {
    const go = () => setRest(true);
    if (document.readyState === "complete") {
      const t = window.setTimeout(go, 0);
      return () => window.clearTimeout(t);
    }
    window.addEventListener("load", go, { once: true });
    return () => window.removeEventListener("load", go);
  }, []);

  // Desktop: the thumbnail of the photo in view is the current one.
  useEffect(() => {
    const el = track.current;
    if (!el || !window.matchMedia("(min-width: 48rem)").matches) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setCurrent([...el.children].indexOf(e.target));
      },
      { threshold: 0.55 },
    );
    for (const child of el.children) io.observe(child);
    return () => io.disconnect();
  }, [slides.length]);

  if (!slides.length) {
    return (
      <section aria-label={en.saree.galleryLabel(saree.name)}>
        <Placeholder />
      </section>
    );
  }

  function goTo(i: number) {
    const el = track.current?.children[i] as HTMLElement | undefined;
    if (!el || !track.current) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Desktop: the photos are stacked down the page, so a thumbnail scrolls the page to its photo.
    if (window.matchMedia("(min-width: 48rem)").matches) el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    else track.current.scrollTo({ left: el.offsetLeft, behavior: reduce ? "auto" : "smooth" });
    setCurrent(i);
  }

  const onPhoto = slides[current]?.kind === "photo";

  return (
    <section aria-label={en.saree.galleryLabel(saree.name)} className="md:grid md:grid-cols-[4.5rem_minmax(0,1fr)] md:gap-4">
      <div className="relative md:order-2">
        <ul
          ref={track}
          tabIndex={0}
          aria-label={en.saree.galleryLabel(saree.name)}
          onScroll={(e) => {
            const el = e.currentTarget;
            const i = Math.round(el.scrollLeft / el.clientWidth);
            if (i !== current) setCurrent(i);
          }}
          className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] md:snap-none md:flex-col md:gap-3 md:overflow-visible [&::-webkit-scrollbar]:hidden"
        >
          {slides.map((slide, i) => (
            <li key={slide.src} className="w-full shrink-0 snap-center md:overflow-hidden md:rounded-[var(--radius-card)]" aria-roledescription="slide" aria-label={`${i + 1} / ${slides.length}`}>
              {slide.kind === "photo" && (i === 0 || rest) ? (
                <Photo src={slide.src} alt={slide.alt} sizes={SIZES} eager={i === 0} rounded="none" />
              ) : slide.kind === "photo" ? (
                <div className="aspect-[4/5] w-full bg-sand/50" />
              ) : (
                <div className="relative aspect-[4/5] w-full bg-sand/50">
                  <video
                    className="absolute inset-0 size-full object-cover"
                    src={slide.src}
                    poster={slide.poster}
                    preload="none"
                    muted
                    playsInline
                    controls
                    aria-label={en.saree.videoLabel(saree.name)}
                  />
                </div>
              )}
            </li>
          ))}
        </ul>
        {onPhoto && photos.length > 0 && (
          <button
            type="button"
            aria-label={en.saree.zoom}
            aria-haspopup="dialog"
            onClick={() => {
              setZoomLoaded(true);
              setZoom(Math.min(current, photos.length - 1));
            }}
            className="absolute right-3 top-3 grid size-11 place-items-center"
          >
            <span className="grid size-10 place-items-center rounded-full bg-peacock text-on-dark transition-transform duration-100 active:scale-95">
              <ZoomIcon size={20} />
            </span>
          </button>
        )}
      </div>

      {slides.length > 1 && (
        <>
          {/* Slim dots under the phone gallery. */}
          <div className="mt-2.5 flex justify-center gap-1.5 md:hidden" aria-hidden="true">
            {slides.map((s, i) => (
              <span key={s.src} className={`h-1 rounded-full transition-all duration-200 ${i === current ? "w-5 bg-ink" : "w-1.5 bg-line"}`} />
            ))}
          </div>
          <ul className="row-scroll mt-2 gap-2 px-4 md:sticky md:top-[calc(var(--header-h)+1.5rem)] md:order-1 md:mt-0 md:flex-col md:self-start md:overflow-visible md:px-0">
            {slides.map((slide, i) => (
              <li key={slide.src}>
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={slide.kind === "video" ? en.saree.videoThumb : en.saree.thumbLabel(i + 1, slides.length)}
                  aria-current={i === current ? "true" : undefined}
                  className="relative block size-16 overflow-hidden rounded-[8px] border-[1.5px] border-transparent p-0.5 aria-[current=true]:border-ink md:size-[4.5rem]"
                >
                  <span className="relative block size-full overflow-hidden rounded-[6px] bg-sand/50">
                    {slide.kind === "photo" && !rest ? null : slide.kind === "photo" ? (
                      <Image src={slide.src} alt="" fill sizes="72px" quality={60} className="object-cover" />
                    ) : (
                      <span className="grid size-full place-items-center text-ink">
                        <PlayIcon size={18} />
                      </span>
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {zoomLoaded && (
        <ZoomViewer
          open={zoom !== null}
          start={zoom ?? 0}
          photos={photos}
          label={en.saree.viewerLabel(saree.name)}
          onClose={(last) => {
            setZoom(null);
            if (last !== undefined) goTo(last);
          }}
        />
      )}
    </section>
  );
}
