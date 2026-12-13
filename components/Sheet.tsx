"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

export type SheetSide = "left" | "right" | "bottom" | "top";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';
const CLOSE_MS = 340;

/** Lock page scroll while any panel is open (counted, so two panels don't fight). */
let locks = 0;
function lockScroll() {
  if (locks++ === 0) {
    const gap = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.overflow = "hidden";
    if (gap > 0) document.documentElement.style.paddingRight = `${gap}px`;
  }
}
function unlockScroll() {
  if (--locks === 0) {
    document.documentElement.style.overflow = "";
    document.documentElement.style.paddingRight = "";
  }
}

/**
 * One slide-in panel over a dim scrim: the menu (left), filters (right), sort and look of the week
 * (bottom), search (top). Only in the page while open. Traps focus, closes on Escape, scrim tap or
 * a swipe in its own direction, locks page scroll, and hands focus back to whatever opened it.
 */
export function Sheet({
  open,
  onClose,
  side,
  label,
  labelledBy,
  className = "",
  children,
  initialFocus,
}: {
  open: boolean;
  onClose: () => void;
  side: SheetSide;
  label?: string;
  labelledBy?: string;
  className?: string;
  children: ReactNode;
  /** CSS selector inside the panel to focus first (the search field, say). */
  initialFocus?: string;
}) {
  const [mounted, setMounted] = useState(open);
  const [shown, setShown] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  // Mount, then slide in on the next frame; on close, slide out, then leave the page.
  if (open && !mounted) setMounted(true);
  if (!open && shown) setShown(false);
  useEffect(() => {
    if (open) {
      opener.current = document.activeElement as HTMLElement | null;
      const id = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
      return () => cancelAnimationFrame(id);
    }
    const t = window.setTimeout(() => setMounted(false), CLOSE_MS);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!mounted) return;
    lockScroll();
    return () => {
      unlockScroll();
      // Back to the button that opened the panel.
      const el = opener.current;
      if (el && document.contains(el)) el.focus({ preventScroll: true });
    };
  }, [mounted]);

  // First focus inside the panel.
  useEffect(() => {
    if (!shown || !panel.current) return;
    const first =
      (initialFocus && panel.current.querySelector<HTMLElement>(initialFocus)) ||
      panel.current.querySelector<HTMLElement>("[data-autofocus]") ||
      panel.current.querySelector<HTMLElement>(FOCUSABLE);
    (first ?? panel.current).focus({ preventScroll: true });
  }, [shown, initialFocus]);

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      e.stopPropagation();
      onCloseRef.current();
      return;
    }
    if (e.key !== "Tab" || !panel.current) return;
    const items = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null || el === document.activeElement);
    if (!items.length) return;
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

  // Swipe to close: sideways for the side drawers, down for bottom sheets (from the handle area).
  const drag = useRef<{ x: number; y: number; axis: "x" | "y" | null; delta: number; t: number } | null>(null);
  function onPointerDown(e: React.PointerEvent) {
    if (e.pointerType === "mouse" || side === "top") return;
    if (side === "bottom" && !(e.target as HTMLElement).closest("[data-drag-handle]")) return;
    drag.current = { x: e.clientX, y: e.clientY, axis: null, delta: 0, t: Date.now() };
  }
  function onPointerMove(e: React.PointerEvent) {
    const d = drag.current;
    if (!d || !panel.current) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.axis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      d.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    }
    const wanted = side === "bottom" ? "y" : "x";
    if (d.axis !== wanted) {
      drag.current = null;
      return;
    }
    // Only follow the finger in the closing direction.
    const delta = side === "left" ? Math.min(0, dx) : side === "right" ? Math.max(0, dx) : Math.max(0, dy);
    d.delta = delta;
    panel.current.dataset.dragging = "";
    panel.current.style.transform = side === "bottom" ? `translateY(${delta}px)` : `translateX(${delta}px)`;
  }
  function onPointerUp() {
    const d = drag.current;
    drag.current = null;
    if (!d || !panel.current) return;
    delete panel.current.dataset.dragging;
    panel.current.style.transform = "";
    const size = side === "bottom" ? panel.current.offsetHeight : panel.current.offsetWidth;
    const fast = Math.abs(d.delta) / Math.max(1, Date.now() - d.t) > 0.5;
    if (Math.abs(d.delta) > Math.min(120, size * 0.3) || (fast && Math.abs(d.delta) > 30)) onCloseRef.current();
  }

  if (!mounted) return null;

  const place =
    side === "left"
      ? "inset-y-0 left-0 w-[84%] max-w-[380px] touch-pan-y"
      : side === "right"
        ? "inset-y-0 right-0 w-[86%] max-w-[420px] touch-pan-y"
        : side === "bottom"
          ? "inset-x-0 bottom-0 max-h-[70dvh] rounded-t-[16px] pb-[var(--safe-bottom)]"
          : "inset-x-0 top-0";

  return createPortal(
    <div className="fixed inset-0 z-[60]" onKeyDown={onKeyDown}>
      <div className="scrim absolute inset-0 bg-scrim" data-state={shown ? "open" : "closed"} onClick={() => onCloseRef.current()} aria-hidden="true" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        aria-labelledby={labelledBy}
        tabIndex={-1}
        data-side={side}
        data-state={shown ? "open" : "closed"}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className={`sheet-panel absolute flex flex-col shadow-[var(--shadow-sheet)] outline-none ${place} ${className}`}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}

/** The small grab handle at the top of a bottom sheet. */
export function GrabHandle() {
  return (
    <div data-drag-handle className="flex h-6 shrink-0 touch-none items-center justify-center" aria-hidden="true">
      <span className="h-1 w-10 rounded-full bg-line" />
    </div>
  );
}
