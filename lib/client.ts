"use client";
/** Small browser-only helpers shared by client components. */
import { useEffect, useSyncExternalStore } from "react";
import { REF_STORAGE_KEY, refFromSearch } from "@/lib/ref";

/** The ad ref tag kept for this visit, or null. */
export function readRef(): string | null {
  try {
    return window.sessionStorage.getItem(REF_STORAGE_KEY);
  } catch {
    return null;
  }
}

/** Save ?ref= (or ?utm_campaign=) from the landing URL for the rest of the visit. */
export function useCaptureRef() {
  useEffect(() => {
    const ref = refFromSearch(window.location.search);
    if (!ref) return;
    try {
      window.sessionStorage.setItem(REF_STORAGE_KEY, ref);
    } catch {
      /* storage blocked */
    }
  }, []);
}

/** The site's own address for links inside WhatsApp messages. */
export function siteUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL;
  return (fromEnv && fromEnv.replace(/\/+$/, "")) || window.location.origin;
}

function subscribeMedia(query: string) {
  return (onChange: () => void) => {
    const mq = window.matchMedia(query);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  };
}

const TOUCH_QUERY = "(pointer: coarse)";
const subscribeTouch = subscribeMedia(TOUCH_QUERY);

/** True unless the main pointer is a finger: WhatsApp links then open in a new tab. Phones stay in the same tab. */
export function useIsDesktop(): boolean {
  return useSyncExternalStore(subscribeTouch, () => !window.matchMedia(TOUCH_QUERY).matches, () => false);
}
