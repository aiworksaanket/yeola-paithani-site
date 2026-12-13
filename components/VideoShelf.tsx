"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { QuickAddButton } from "@/components/QuickAddButton";
import {
  ArrowRightIcon,
  Diamond,
  PauseIcon,
  PlayIcon,
} from "@/components/Icons";
import { RowArrows } from "@/components/RowArrows";
import { en } from "@/content/en";
import { displayPrice } from "@/lib/format";
import { maxPlaying, setVideosOn, useInteracted, useVideosOn } from "@/lib/videoPrefs";
import type { VideoSaree } from "@/lib/videos";

const t = en.videos;

// The player's code is fetched only when a shopper opens a video (or presses on a card).
const loadPlayer = () => import("@/components/VideoPlayer");
const VideoPlayer = dynamic(loadPlayer, { ssr: false });

/**
 * Tall 9:16 drape videos, as a sideways row (Home) or a grid (the Videos page).
 *
 * Nothing is fetched until the row is about 300 px from the screen: then each card shows its poster
 * and a muted, looping, preload="none" video. Only cards at least 60% on screen play, two at most on phones and six from 768 px,
 * and every clip pauses off screen, when the tab is hidden, while the player is open, after the
 * Pause button, and (unless the shopper presses Play) under reduced motion, Data Saver or 2G.
 * Nothing plays before the visitor's first scroll, touch, key press or mouse move (lib/videoPrefs.ts).
 */
export function VideoShelf({
  videos,
  showPrices,
  layout,
  viewAllHref,
}: {
  videos: VideoSaree[];
  showPrices: boolean;
  layout: "row" | "grid";
  /** Home only: the "View all" link beside the pause button, and the last tile. */
  viewAllHref?: string;
}) {
  const on = useVideosOn();
  const started = useInteracted();
  const [openAt, setOpenAt] = useState<number | null>(null);
  const [near, setNear] = useState(layout === "grid");
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const ratios = useRef(new Map<Element, number>());
  const suspended = openAt !== null;

  // Play the first two cards that are at least 60% on screen; pause every other clip.
  const update = useCallback(() => {
    const el = list.current;
    if (!el) return;
    let budget =
      on && started && !suspended && document.visibilityState === "visible"
        ? maxPlaying()
        : 0;
    for (const box of el.querySelectorAll<HTMLElement>("[data-video-box]")) {
      const video = box.querySelector("video");
      if (!video) continue;
      if (budget > 0 && (ratios.current.get(box) ?? 0) >= 0.6) {
        budget--;
        if (video.paused) video.play().catch(() => {});
      } else if (!video.paused) {
        video.pause();
      }
    }
  }, [on, started, suspended]);
  const updateRef = useRef(update);
  useEffect(() => {
    updateRef.current = update;
    update();
  }, [update]);

  // How much of each card is on screen.
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          ratios.current.set(
            e.target,
            e.isIntersecting ? e.intersectionRatio : 0,
          );
        updateRef.current();
      },
      { threshold: [0, 0.6, 1] },
    );
    el.querySelectorAll("[data-video-box]").forEach((box) => io.observe(box));
    const onVisibility = () => updateRef.current();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [videos]);

  // The row starts fetching once it is about 300 px from the screen.
  useEffect(() => {
    if (near || !root.current) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(root.current);
    return () => io.disconnect();
  }, [near]);

  const scheduleUpdate = useCallback(
    () => requestAnimationFrame(() => updateRef.current()),
    [],
  );
  const row = layout === "row";

  return (
    <div ref={root}>
      <div
        className={`page-x flex items-center ${viewAllHref ? "justify-between" : "justify-center"} gap-4`}
      >
        <button
          type="button"
          onClick={() => setVideosOn(!on)}
          className="inline-flex min-h-11 items-center gap-2 rounded-full px-1 text-[0.8125rem] font-medium uppercase tracking-[0.12em] text-ink"
        >
          <span className="grid size-8 place-items-center rounded-full border border-line bg-paper">
            {on ? (
              <PauseIcon size={14} />
            ) : (
              <PlayIcon size={14} fill="currentColor" />
            )}
          </span>
          {on ? t.pause : t.play}
        </button>
        {viewAllHref && (
          <Link
            href={viewAllHref}
            className="link inline-flex min-h-11 items-center gap-1.5 text-[0.8125rem] font-medium uppercase tracking-[0.12em]"
          >
            {t.viewAll}
            <ArrowRightIcon size={15} />
          </Link>
        )}
      </div>

      <div className={`relative ${row ? "mt-4" : "page-x mt-6"}`}>
        <ul
          ref={list}
          id={row ? "video-row" : undefined}
          aria-label={t.rowLabel}
          className={
            row
              ? "row-scroll gap-3 px-4 md:gap-6 md:px-10 xl:px-[max(2.5rem,calc((100vw-1320px)/2))]"
              : "grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-6 md:gap-y-12 xl:grid-cols-4"
          }
          onPointerDown={() => void loadPlayer()}
        >
          {videos.map((v, i) => (
            <li
              key={v.slug}
              className={row ? "w-[41vw] max-w-60 md:w-[21vw]" : undefined}
            >
              <VideoCard
                video={v}
                showPrices={showPrices}
                near={near}
                rowRoot={row ? list : null}
                onMedia={scheduleUpdate}
                onOpen={() => setOpenAt(i)}
                headingLevel={row ? "h3" : "h2"}
                priority={!row && i < 2}
              />
            </li>
          ))}
          {row && viewAllHref && (
            <li className="w-[41vw] max-w-60 md:w-[21vw]">
              <Link
                href={viewAllHref}
                className="tile flex aspect-[9/16] flex-col items-center justify-center gap-4 rounded-[var(--radius-card)] bg-peacock px-4 text-center text-on-dark"
              >
                <Diamond size={7} className="text-zari" />
                <span className="font-serif text-[22px] font-medium leading-tight md:text-[26px]">
                  {t.seeAll}
                </span>
                <span className="grid size-10 place-items-center rounded-full border border-on-dark/40">
                  <ArrowRightIcon size={16} />
                </span>
              </Link>
            </li>
          )}
        </ul>
        {row && <RowArrows target="video-row" label={t.next} />}
      </div>

      {openAt !== null && (
        <VideoPlayer
          videos={videos}
          start={openAt}
          showPrices={showPrices}
          onClose={() => {
            setOpenAt(null);
          }}
        />
      )}
    </div>
  );
}

function VideoCard({
  video,
  showPrices,
  near,
  rowRoot,
  onMedia,
  onOpen,
  headingLevel,
  priority = false,
}: {
  video: VideoSaree;
  showPrices: boolean;
  near: boolean;
  rowRoot: RefObject<HTMLUListElement | null> | null;
  onMedia: () => void;
  onOpen: () => void;
  headingLevel: "h2" | "h3";
  /** At the top of the Videos page: fetch the poster first, as the page's largest picture. */
  priority?: boolean;
}) {
  const Heading = headingLevel;
  const box = useRef<HTMLDivElement>(null);
  // In a sideways row, a card fetches once it is within a screen's width of the row's visible part.
  const [inReach, setInReach] = useState(!rowRoot);
  const [playing, setPlaying] = useState(false);
  // The clip is added only once its poster has painted, so the poster is always seen first.
  const [posterReady, setPosterReady] = useState(false);
  const poster = useRef<HTMLImageElement>(null);
  const load = near && inReach;

  useEffect(() => {
    const img = poster.current;
    if (load && img?.complete) setPosterReady(true);
  }, [load]);

  useEffect(() => {
    if (inReach || !rowRoot?.current || !box.current) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInReach(true);
          io.disconnect();
        }
      },
      { root: rowRoot.current, rootMargin: "0px 100%" },
    );
    io.observe(box.current);
    return () => io.disconnect();
  }, [inReach, rowRoot]);

  useEffect(() => {
    if (load && posterReady) onMedia();
  }, [load, posterReady, onMedia]);

  return (
    <article className="saree-card relative">
      <div
        ref={box}
        data-video-box
        className="relative aspect-[9/16] overflow-hidden rounded-[var(--radius-card)] bg-sand/50"
      >
        {load && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- a fixed 360 × 640 still made for this slot */}
            <img
              ref={poster}
              src={video.videos.poster}
              alt=""
              width={360}
              height={640}
              decoding="async"
              fetchPriority={priority ? "high" : undefined}
              onLoad={() => setPosterReady(true)}
              onError={() => setPosterReady(true)}
              className="absolute inset-0 size-full object-cover"
            />
            {posterReady && (
              <video
                ref={(el) => {
                  if (el) {
                    el.defaultMuted = true;
                    el.muted = true;
                  }
                }}
                src={video.videos.row}
                muted
                playsInline
                loop
                preload="none"
                disablePictureInPicture
                disableRemotePlayback
                aria-hidden="true"
                tabIndex={-1}
                onPlaying={() => setPlaying(true)}
                className={`video-fade absolute inset-0 size-full object-cover ${playing ? "opacity-100" : "opacity-0"}`}
              />
            )}
          </>
        )}
        <span
          className="pointer-events-none absolute bottom-2.5 left-2.5 grid size-8 place-items-center rounded-full bg-heading/55 text-on-dark"
          aria-hidden="true"
        >
          <PlayIcon size={13} fill="currentColor" />
        </span>
        <QuickAddButton saree={video} className="absolute bottom-0.5 right-0.5 z-10" />
      </div>
      <div className="px-1 pt-3 text-center">
        <Heading className="clamp-2 text-[17px] leading-[1.2] md:text-[19px]">
          <button
            type="button"
            onClick={onOpen}
            aria-label={t.open(video.name)}
            aria-haspopup="dialog"
            className="text-balance after:absolute after:inset-0 after:rounded-[var(--radius-card)] after:content-['']"
          >
            {video.name}
          </button>
        </Heading>
        <p className="mt-1 text-[0.75rem] tracking-[0.04em] text-muted">
          <span className="whitespace-nowrap">{en.labels[video.type]}</span>
          <span className="whitespace-nowrap">
            {" · "}
            <span translate="no">{video.code}</span>
          </span>
        </p>
        <p className="mt-1 font-serif text-[16px] font-medium text-heading lining-nums tabular-nums md:text-[17px]">
          {displayPrice(video.price, showPrices)}
        </p>
      </div>
    </article>
  );
}
