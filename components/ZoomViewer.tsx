"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CloseIcon } from "@/components/Icons";
import { en } from "@/content/en";

type PhotoSlide = { src: string; alt: string };

const FOCUSABLE = "button, [href], [tabindex]:not([tabindex='-1'])";

/**
 * Full-screen photos on ink. Swipe sideways between photos; pinch or double-tap to zoom and drag to
 * look around; swipe down (when not zoomed), the X or Escape to close. Focus stays inside.
 */
export function ZoomViewer({
  open,
  start,
  photos,
  label,
  onClose,
}: {
  open: boolean;
  start: number;
  photos: PhotoSlide[];
  label: string;
  onClose: (lastIndex?: number) => void;
}) {
  const [index, setIndex] = useState(start);
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragY, setDragY] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ dist: number; scale: number; panX: number; panY: number; x: number; y: number; startY: number; mode: "pinch" | "pan" | "down" | null; lastTap: number }>({
    dist: 0,
    scale: 1,
    panX: 0,
    panY: 0,
    x: 0,
    y: 0,
    startY: 0,
    mode: null,
    lastTap: 0,
  });
  const opener = useRef<HTMLElement | null>(null);
  const indexRef = useRef(index);
  useEffect(() => {
    indexRef.current = index;
  }, [index]);

  // Open: remember the opener, lock scroll, jump to the chosen photo, focus the close button.
  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    const before = html.style.overflow;
    html.style.overflow = "hidden";
    requestAnimationFrame(() => {
      const el = track.current;
      if (el) el.scrollLeft = start * el.clientWidth;
      root.current?.querySelector<HTMLElement>("[data-close]")?.focus();
    });
    return () => {
      html.style.overflow = before;
      opener.current?.focus({ preventScroll: true });
    };
  }, [open, start]);

  function reset() {
    setScale(1);
    setPan({ x: 0, y: 0 });
  }
  function close() {
    reset();
    setDragY(0);
    onClose(indexRef.current);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      e.stopPropagation();
      close();
    } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      const el = track.current;
      if (!el) return;
      const next = Math.max(0, Math.min(photos.length - 1, index + (e.key === "ArrowRight" ? 1 : -1)));
      reset();
      el.scrollTo({ left: next * el.clientWidth });
    } else if (e.key === "Tab" && root.current) {
      const items = [...root.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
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

  function onPointerDown(e: React.PointerEvent) {
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current;
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      g.dist = Math.hypot(a.x - b.x, a.y - b.y);
      g.scale = scale;
      g.mode = "pinch";
    } else if (pointers.current.size === 1) {
      const now = Date.now();
      if (now - g.lastTap < 280) {
        // Double tap: zoom in to 2.5x, or back out.
        if (scale > 1) reset();
        else setScale(2.5);
        g.lastTap = 0;
        return;
      }
      g.lastTap = now;
      g.x = e.clientX;
      g.y = e.clientY;
      g.startY = e.clientY;
      g.panX = pan.x;
      g.panY = pan.y;
      g.mode = scale > 1 ? "pan" : null;
    }
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current;
    if (g.mode === "pinch" && pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      setScale(Math.max(1, Math.min(4, (g.scale * dist) / Math.max(1, g.dist))));
    } else if (g.mode === "pan") {
      setPan({ x: g.panX + (e.clientX - g.x), y: g.panY + (e.clientY - g.y) });
    } else if (scale === 1 && pointers.current.size === 1) {
      const dy = e.clientY - g.startY;
      const dx = Math.abs(e.clientX - g.x);
      if (g.mode === "down" || (dy > 12 && dy > dx * 1.5)) {
        g.mode = "down";
        setDragY(Math.max(0, dy));
      }
    }
  }
  function onPointerUp(e: React.PointerEvent) {
    pointers.current.delete(e.pointerId);
    const g = gesture.current;
    if (g.mode === "down") {
      if (dragY > 110) close();
      else setDragY(0);
      g.mode = null;
    } else if (pointers.current.size === 0) {
      if (scale <= 1.05) reset();
      g.mode = null;
    }
  }

  if (!open) return null;

  const fade = Math.max(0.35, 1 - dragY / 400);
  return createPortal(
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onKeyDown={onKeyDown}
      className="fade-in fixed inset-0 z-[70] flex flex-col text-on-dark"
      style={{ backgroundColor: `rgb(26 42 34 / ${0.97 * fade})` }}
    >
      <div className="flex shrink-0 items-center justify-between px-2 pt-[env(safe-area-inset-top)]">
        <p className="px-3 text-[0.8125rem] lining-nums tabular-nums text-on-dark-muted" aria-live="polite">
          {index + 1} / {photos.length}
        </p>
        <button type="button" data-close onClick={close} aria-label={en.saree.closeViewer} className="grid size-11 place-items-center">
          <CloseIcon size={24} />
        </button>
      </div>
      <div
        ref={track}
        onScroll={(e) => {
          const el = e.currentTarget;
          const i = Math.round(el.scrollLeft / el.clientWidth);
          if (i !== index) {
            setIndex(i);
            reset();
          }
        }}
        className={`flex min-h-0 flex-1 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${scale > 1 ? "overflow-hidden" : "overflow-x-auto"}`}
        style={{ transform: dragY ? `translateY(${dragY}px)` : undefined }}
      >
        {photos.map((p, i) => (
          <div
            key={p.src}
            className="relative h-full w-full shrink-0 snap-center overflow-hidden"
            style={{ touchAction: scale > 1 ? "none" : "pan-x" }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <div
              className="absolute inset-0 transition-transform duration-150 ease-out"
              style={i === index ? { transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})` } : undefined}
            >
              <Image src={p.src} alt={p.alt} fill sizes="100vw" quality={60} className="object-contain" draggable={false} />
            </div>
          </div>
        ))}
      </div>
      <div className="h-[calc(1rem+var(--safe-bottom))] shrink-0" />
    </div>,
    document.body,
  );
}
