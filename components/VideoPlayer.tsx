"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDownIcon, ChevronUpIcon, CloseIcon, HeartIcon, PlayIcon, WhatsAppIcon } from "@/components/Icons";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { en } from "@/content/en";
import { displayPrice } from "@/lib/format";
import { toggleShortlist, useShortlist } from "@/lib/shortlist";
import { deviceKeepsStill } from "@/lib/videoPrefs";
import type { VideoSaree } from "@/lib/videos";

const t = en.videos;
const FOCUSABLE = "button:not([disabled]), [href], [tabindex]:not([tabindex='-1'])";
const HISTORY_KEY = "ypVideoPlayer";
/** Open players. React mounts effects twice in development, so the history entry is shared. */
let openCount = 0;

/**
 * Full-screen drape videos. Swipe up and down (or the arrow keys) for the next and previous saree;
 * the X, Escape or the phone's back button close it and return focus to the card that opened it.
 * One clip plays at a time. Under reduced motion, Data Saver or 2G it waits for a tap on Play.
 * The sheet below has the saree's name, code and price, Ask on WhatsApp, Add to shortlist and View saree.
 */
export default function VideoPlayer({
  videos,
  start,
  showPrices,
  onClose,
}: {
  videos: VideoSaree[];
  start: number;
  showPrices: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [index, setIndex] = useState(start);
  const [playing, setPlaying] = useState(() => !deviceKeepsStill());
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const pendingHref = useRef<string | null>(null);
  const closing = useRef(false);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const list = useShortlist();
  const saree = videos[index];
  const saved = !!list?.includes(saree.slug);

  // Open: remember the opener, lock page scroll, add a history entry so the phone's back button
  // closes the player, jump to the chosen clip and focus the close button.
  useEffect(() => {
    opener.current = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    const before = html.style.overflow;
    html.style.overflow = "hidden";
    openCount++;
    if (!window.history.state?.[HISTORY_KEY]) {
      window.history.pushState({ ...window.history.state, [HISTORY_KEY]: true }, "", window.location.href);
    }

    const onPop = () => {
      closing.current = true;
      onCloseRef.current();
      const href = pendingHref.current;
      if (href) router.push(href);
    };
    window.addEventListener("popstate", onPop);

    requestAnimationFrame(() => {
      const el = track.current;
      if (el) el.scrollTop = start * el.clientHeight;
      root.current?.querySelector<HTMLElement>("[data-close]")?.focus();
    });

    return () => {
      window.removeEventListener("popstate", onPop);
      html.style.overflow = before;
      // Closed some other way (the page changed): drop our history entry if it is still on top.
      openCount--;
      const closedHere = closing.current;
      setTimeout(() => {
        if (openCount === 0 && !closedHere && window.history.state?.[HISTORY_KEY]) window.history.back();
      }, 0);
      if (!pendingHref.current) opener.current?.focus({ preventScroll: true });
    };
    // Runs once per opening; start is fixed for that opening.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Close by going back one step, so the history entry we added is used up. */
  function close() {
    if (window.history.state?.[HISTORY_KEY]) window.history.back();
    else {
      closing.current = true;
      onClose();
    }
  }

  // Play only the clip on screen; rewind the others so each starts from the top.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    el.querySelectorAll<HTMLVideoElement>("video[data-i]").forEach((v) => {
      const i = Number(v.dataset.i);
      if (i === index && playing) {
        // Only a browser that refuses to autoplay stops the player. A start cut short by the next
        // swipe (an AbortError on a slow connection) is not a reason to stop.
        v.play().catch((error: DOMException) => {
          if (error.name === "NotAllowedError") setPlaying(false);
        });
      }
      else {
        v.pause();
        if (i !== index && v.currentTime > 0) v.currentTime = 0;
      }
    });
  }, [index, playing]);

  // The thin progress line along the top follows the clip on screen.
  useEffect(() => {
    let frame = 0;
    const tick = () => {
      const v = track.current?.querySelector<HTMLVideoElement>(`video[data-i="${index}"]`);
      if (v && bar.current && v.duration) bar.current.style.transform = `scaleX(${Math.min(1, v.currentTime / v.duration)})`;
      frame = requestAnimationFrame(tick);
    };
    if (bar.current) bar.current.style.transform = "scaleX(0)";
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [index]);

  function go(to: number) {
    const el = track.current;
    if (!el) return;
    const next = Math.max(0, Math.min(videos.length - 1, to));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ top: next * el.clientHeight, behavior: reduce ? "auto" : "smooth" });
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      e.stopPropagation();
      close();
    } else if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      go(index + 1);
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      go(index - 1);
    } else if (e.key === "Tab" && root.current) {
      const items = [...root.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((n) => n.offsetParent !== null);
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  const navBtn =
    "pointer-events-auto grid size-11 place-items-center rounded-full border border-on-dark/35 text-on-dark transition-colors duration-200 hover:bg-on-dark hover:text-heading disabled:pointer-events-none disabled:opacity-30";

  return createPortal(
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={t.playerLabel}
      onKeyDown={onKeyDown}
      className="player-in fixed inset-0 z-[70] flex justify-center bg-heading text-on-dark"
    >
      <div className="relative flex h-full w-full max-w-[30rem] flex-col">
        {/* Clips, one screen each, snapping as they are swiped. */}
        <div className="relative min-h-0 flex-1">
          <div
            ref={track}
            onScroll={(e) => {
              const el = e.currentTarget;
              const i = Math.round(el.scrollTop / Math.max(1, el.clientHeight));
              if (i !== index && i >= 0 && i < videos.length) setIndex(i);
            }}
            className="absolute inset-0 snap-y snap-mandatory overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {videos.map((v, i) => {
              const nearby = Math.abs(i - index) <= 1;
              return (
                <div key={v.slug} className="relative h-full w-full snap-start snap-always" aria-hidden={i !== index ? "true" : undefined}>
                  {nearby ? (
                    <video
                      data-i={i}
                      ref={(el) => {
                        if (el) {
                          el.defaultMuted = true;
                          el.muted = true;
                        }
                      }}
                      src={v.videos.full}
                      poster={v.videos.poster}
                      muted
                      playsInline
                      loop
                      preload={i === index ? "auto" : "none"}
                      disablePictureInPicture
                      disableRemotePlayback
                      onClick={() => setPlaying((p) => !p)}
                      className="size-full object-contain"
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element -- a fixed 360 × 640 still
                    <img src={v.videos.poster} alt="" loading="lazy" className="size-full object-contain" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Top bar over the clip: progress line, counter, close. */}
          <div className="pointer-events-none absolute inset-x-0 top-0 bg-[linear-gradient(to_bottom,rgb(26_42_34/0.6),transparent)] pb-8 pt-[env(safe-area-inset-top)]">
            <div className="mx-3 mt-2 h-0.5 overflow-hidden rounded-full bg-on-dark/25">
              <div ref={bar} className="h-full origin-left bg-zari" style={{ transform: "scaleX(0)" }} />
            </div>
            <div className="flex items-center justify-between px-1">
              <p className="px-3 text-[0.8125rem] lining-nums tabular-nums text-on-dark" aria-live="polite" aria-atomic="true">
                <span className="sr-only">{saree.name}, </span>
                {t.counter(index + 1, videos.length)}
              </p>
              <button type="button" data-close onClick={close} aria-label={t.close} className="pointer-events-auto grid size-11 place-items-center">
                <CloseIcon size={24} />
              </button>
            </div>
          </div>

          {/* Play and pause for the clip on screen. */}
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? t.pauseOne : t.playOne}
            className={`absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-heading/60 text-on-dark transition-opacity duration-200 focus-visible:opacity-100 ${
              playing ? "opacity-0" : "opacity-100"
            }`}
          >
            <PlayIcon size={26} fill="currentColor" />
          </button>

          {/* Previous and next, on screens with room beside the clip. */}
          <div className="pointer-events-none absolute right-[-4.5rem] top-1/2 hidden -translate-y-1/2 flex-col gap-3 md:flex">
            <button type="button" onClick={() => go(index - 1)} disabled={index === 0} aria-label={t.previous} className={navBtn}>
              <ChevronUpIcon size={20} />
            </button>
            <button type="button" onClick={() => go(index + 1)} disabled={index === videos.length - 1} aria-label={t.next} className={navBtn}>
              <ChevronDownIcon size={20} />
            </button>
          </div>
        </div>

        {/* The saree on screen. */}
        <section aria-label={saree.name} className="player-sheet-in shrink-0 rounded-t-[var(--radius-tile)] bg-paper px-4 pb-[calc(1rem+var(--safe-bottom))] pt-4 text-ink">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="truncate text-[20px] leading-tight">{saree.name}</h2>
              <p className="mt-0.5 text-[0.75rem] tracking-[0.04em] text-muted">
                {en.labels[saree.type]} · <span translate="no">{saree.code}</span>
              </p>
            </div>
            <p className="shrink-0 font-serif text-[19px] font-medium text-heading lining-nums tabular-nums">{displayPrice(saree.price, showPrices)}</p>
          </div>
          <WhatsAppLink intent={{ type: "single", saree }} className="btn btn-primary mt-3 w-full">
            <WhatsAppIcon size={18} />
            {t.ask}
          </WhatsAppLink>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button type="button" aria-pressed={saved} onClick={() => toggleShortlist(saree.slug)} className="btn btn-pill gap-1.5 px-2 text-[0.75rem] tracking-[0.06em]">
              <HeartIcon size={16} filled={saved} />
              {saved ? t.added : t.add}
            </button>
            <Link
              href={`/s/${saree.slug}`}
              onClick={(e) => {
                // Use up the player's history entry first, then go to the saree page.
                if (e.metaKey || e.ctrlKey || e.shiftKey || !window.history.state?.[HISTORY_KEY]) return;
                e.preventDefault();
                pendingHref.current = `/s/${saree.slug}`;
                window.history.back();
              }}
              className="btn btn-pill px-2 text-[0.75rem] tracking-[0.06em]"
            >
              {t.view}
            </Link>
          </div>
        </section>
      </div>
    </div>,
    document.body,
  );
}
