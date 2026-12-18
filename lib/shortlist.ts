"use client";
/**
 * The shortlist lives on the shopper's device in localStorage, as a list of saree slugs.
 * No accounts, no server. Shared across tabs through the storage event.
 */
import { useSyncExternalStore } from "react";

const KEY = "yp-shortlist";
const CHANGE = "yp-shortlist-change";
const MAX = 100;

let cachedRaw: string | null | undefined;
let cachedList: string[] = [];

function read(): string[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    raw = null; // storage blocked (private mode on some browsers)
  }
  if (raw === cachedRaw) return cachedList;
  cachedRaw = raw;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    cachedList = Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : [];
  } catch {
    cachedList = [];
  }
  return cachedList;
}

function write(list: string[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX)));
  } catch {
    /* storage full or blocked: the shortlist simply isn't saved */
  }
  window.dispatchEvent(new Event(CHANGE));
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE, onChange);
  };
}

/** null while rendering on the server or before hydration, so nothing flashes. */
export function useShortlist(): string[] | null {
  return useSyncExternalStore<string[] | null>(subscribe, read, () => null);
}

export function addToShortlist(slug: string) {
  const list = read();
  if (!list.includes(slug)) write([...list, slug]);
}

/** Put back an earlier shortlist exactly, order included (for Undo). */
export function restoreShortlist(list: string[]) {
  write(list);
}

export function removeFromShortlist(slug: string) {
  write(read().filter((s) => s !== slug));
}

export function toggleShortlist(slug: string): boolean {
  const has = read().includes(slug);
  if (has) removeFromShortlist(slug);
  else addToShortlist(slug);
  return !has;
}
