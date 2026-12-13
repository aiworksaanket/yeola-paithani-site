/**
 * Turn one Google Sheet row into a Saree, or explain why the row was skipped.
 * One bad row must never break the site, so this never throws.
 */
import type { Saree, SareeStatus, SareeType } from "@/lib/types";

export type RowResult = { ok: true; saree: Saree } | { ok: false; reason: string };

const CODE = /^[A-Za-z0-9][A-Za-z0-9-]{0,30}$/;
const PHOTO = /^\/images\/sarees\/[A-Za-z0-9._-]+\.(jpe?g|png|webp|avif)$/i;
const VIDEO = /^\/images\/sarees\/[A-Za-z0-9._-]+\.mp4$/i;

const TYPES: SareeType[] = ["Pure", "Semi"];
const STATUSES: SareeStatus[] = ["Available", "Reserved", "Sold"];

function list(value: string): string[] {
  return value
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
}

function caseMatch<T extends string>(value: string, allowed: T[]): T | null {
  return allowed.find((a) => a.toLowerCase() === value.trim().toLowerCase()) ?? null;
}

function yesNo(value: string): boolean | null {
  const v = value.trim().toLowerCase();
  if (v === "yes" || v === "y" || v === "true") return true;
  if (v === "no" || v === "n" || v === "false" || v === "") return false;
  return null;
}

/** Accepts "18500", "18,500", "₹18,500" and "Rs 18500". */
function parsePrice(value: string): number | null {
  const digits = value.replace(/^\s*(₹|rs\.?|inr)\s*/i, "").replace(/,/g, "").trim();
  if (!/^\d+$/.test(digits)) return null;
  const n = Number(digits);
  return n > 0 && n < 10_000_000 ? n : null;
}

/** Keep a photo path only if it is one of ours; a bare file name gets the folder added. */
function photoPath(value: string): string | null {
  const v = value.startsWith("/") ? value : `/images/sarees/${value}`;
  return PHOTO.test(v) ? v : null;
}

export function rowToSaree(row: Record<string, string>, isSample = false): RowResult {
  const get = (key: string) => (row[key] ?? "").trim();

  const code = get("code").toUpperCase();
  if (!code) return { ok: false, reason: "missing code" };
  if (!CODE.test(code)) return { ok: false, reason: `code "${code}" may only use letters, numbers and dashes` };

  const name = get("name");
  if (!name) return { ok: false, reason: `${code}: missing name` };

  const type = caseMatch(get("type"), TYPES);
  if (!type) return { ok: false, reason: `${code}: type must be Pure or Semi` };

  const price = parsePrice(get("price"));
  if (price === null) return { ok: false, reason: `${code}: price "${get("price")}" is not a whole number of rupees` };

  const status = caseMatch(get("status") || "Available", STATUSES);
  if (!status) return { ok: false, reason: `${code}: status must be Available, Reserved or Sold` };

  const isNew = yesNo(get("new"));
  const silkMark = yesNo(get("silk_mark"));
  if (isNew === null) return { ok: false, reason: `${code}: new must be yes or no` };
  if (silkMark === null) return { ok: false, reason: `${code}: silk_mark must be yes or no` };

  const photos: string[] = [];
  for (const raw of list(get("photos"))) {
    const path = photoPath(raw);
    // A bad photo path is dropped, not the whole saree; the placeholder shows instead.
    if (path) photos.push(path);
    else console.warn(`[catalog] ${code}: ignored photo "${raw}"`);
  }

  const videoRaw = get("video");
  const videoPathValue = videoRaw ? (videoRaw.startsWith("/") ? videoRaw : `/images/sarees/${videoRaw}`) : "";
  const video = videoPathValue && VIDEO.test(videoPathValue) ? videoPathValue : undefined;
  if (videoRaw && !video) console.warn(`[catalog] ${code}: ignored video "${videoRaw}"`);

  return {
    ok: true,
    saree: {
      code,
      slug: code.toLowerCase(),
      name,
      type,
      colour: get("colour"),
      motif: get("motif"),
      border: get("border"),
      price,
      status,
      photos,
      ...(video ? { video } : {}),
      occasions: list(get("occasions")),
      isNew,
      silkMark,
      description: get("description"),
      fabric: get("fabric"),
      zari: get("zari"),
      length: get("length"),
      blousePiece: get("blouse_piece"),
      isSample,
    },
  };
}

/** Validate every row, skip and log the bad ones, and drop repeated codes after the first. */
export function rowsToSarees(rows: Record<string, string>[], isSample = false): Saree[] {
  const out: Saree[] = [];
  const seen = new Set<string>();
  rows.forEach((row, i) => {
    const result = rowToSaree(row, isSample);
    const line = i + 2; // +1 for the header, +1 because sheets count from 1
    if (!result.ok) {
      console.warn(`[catalog] skipped sheet row ${line}: ${result.reason}`);
      return;
    }
    if (seen.has(result.saree.code)) {
      console.warn(`[catalog] skipped sheet row ${line}: code ${result.saree.code} appears twice`);
      return;
    }
    seen.add(result.saree.code);
    out.push(result.saree);
  });
  return out;
}
