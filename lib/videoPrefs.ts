"use client";
/**
 * Whether drape videos may play by themselves.
 *
 * Clips start only after the visitor's first scroll, touch, key press or mouse move. The page's
 * largest picture is settled by then, so a clip's first frame never becomes the page's LCP.
 *
 * They stay still when the shopper asks for reduced motion, has Data Saver on, or is on a 2G
 * connection. Pausing with the button is remembered for the visit (sessionStorage), and so is
 * pressing Play, which lets them play even on a device that would otherwise keep them still.
 */
import { useSyncExternalStore } from "react";

const KEY = "yp-videos";
const CHANGE = "yp-videos-change";
const REDUCE = "(prefers-reduced-motion: reduce)";

/**
 * At most this many clips play at once: 2 on phones (data and battery), 6 from 768 px, where the
 * row shows four or five cards side by side (Sanket asked for every card on screen to play on desktop).
 */
export function maxPlaying(): number {
  return window.matchMedia("(min-width: 48rem)").matches ? 6 : 2;
}

type Connection = EventTarget & { saveData?: boolean; effectiveType?: string };

function connection(): Connection | undefined {
  return (navigator as Navigator & { connection?: Connection }).connection;
}

/** True when the device asks for stillness or light data use. */
export function deviceKeepsStill(): boolean {
  if (window.matchMedia(REDUCE).matches) return true;
  const c = connection();
  if (c?.saveData) return true;
  return !!c?.effectiveType && /(^|-)2g$/.test(c.effectiveType);
}

function readChoice(): "on" | "off" | null {
  try {
    const v = window.sessionStorage.getItem(KEY);
    return v === "on" || v === "off" ? v : null;
  } catch {
    return null;
  }
}

export function setVideosOn(on: boolean) {
  try {
    window.sessionStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    /* storage blocked: the choice lasts until the page is left */
  }
  memory = on ? "on" : "off";
  window.dispatchEvent(new Event(CHANGE));
}

// Kept in memory too, for browsers that block sessionStorage.
let memory: "on" | "off" | null = null;

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(REDUCE);
  const c = connection();
  window.addEventListener(CHANGE, onChange);
  mq.addEventListener("change", onChange);
  c?.addEventListener?.("change", onChange);
  return () => {
    window.removeEventListener(CHANGE, onChange);
    mq.removeEventListener("change", onChange);
    c?.removeEventListener?.("change", onChange);
  };
}

function snapshot(): boolean {
  const choice = readChoice() ?? memory;
  if (choice) return choice === "on";
  return !deviceKeepsStill();
}

/** True when clips may play by themselves. Always false on the server and before hydration. */
export function useVideosOn(): boolean {
  return useSyncExternalStore(subscribe, snapshot, () => false);
}

// ---- First interaction ----
let interacted = false;
const FIRST = ["scroll", "wheel", "pointerdown", "touchstart", "keydown", "pointermove"] as const;

function onFirst(e: Event) {
  if (e.type === "pointermove" && (e as PointerEvent).pointerType !== "mouse") return;
  interacted = true;
  FIRST.forEach((type) => window.removeEventListener(type, onFirst, true));
  window.dispatchEvent(new Event(CHANGE));
}

function subscribeFirst(onChange: () => void) {
  if (!interacted) FIRST.forEach((type) => window.addEventListener(type, onFirst, { capture: true, passive: true }));
  window.addEventListener(CHANGE, onChange);
  return () => window.removeEventListener(CHANGE, onChange);
}

/** True once the visitor has scrolled, touched, typed or moved the mouse since opening the site. */
export function useInteracted(): boolean {
  return useSyncExternalStore(subscribeFirst, () => interacted, () => false);
}
