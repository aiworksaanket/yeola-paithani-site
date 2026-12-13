/**
 * The catalog. Reads the owner's Google Sheet (published as CSV) when SHEET_CSV_URL is set,
 * otherwise the local sample file. Cached and regenerated every 5 minutes, so an owner's
 * change shows up within about 5 minutes without a redeploy.
 */
import "server-only";
import fs from "node:fs";
import path from "node:path";
import { cacheLife } from "next/cache";
import videoOrder from "@/content/videos.json";
import sample from "@/data/sarees.sample.json";
import { csvToRecords } from "@/lib/csv";
import { sortForDisplay } from "@/lib/filters";
import { toCard, type Saree } from "@/lib/types";
import { rowsToSarees } from "@/lib/validate";
import { pickVideoSarees, type VideoSaree } from "@/lib/videos";

/** The last catalog read successfully from the sheet, kept in memory for this server instance. */
let lastGood: Saree[] | null = null;

async function readSheet(url: string): Promise<Saree[]> {
  const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`sheet answered ${res.status}`);
  const text = await res.text();
  if (/^\s*</.test(text)) throw new Error("sheet link returned a web page, not CSV (is it published as CSV?)");
  const sarees = rowsToSarees(csvToRecords(text), false);
  if (!sarees.length) throw new Error("sheet has no valid rows");
  return sarees;
}

/**
 * Photo files Sanket hasn't added yet are left out, so the placeholder shows instead of a
 * broken image. Only checked where the public folder is on disk (local and at build time);
 * elsewhere the photo component falls back to the placeholder if a file fails to load.
 */
function keepExistingPhotos(sarees: Saree[]): Saree[] {
  const publicDir = path.join(process.cwd(), "public");
  if (!fs.existsSync(path.join(publicDir, "images"))) return sarees;
  const exists = (p: string) => fs.existsSync(path.join(publicDir, p));
  return sarees.map((s) => ({
    ...s,
    photos: s.photos.filter(exists),
    video: s.video && exists(s.video) ? s.video : undefined,
  }));
}

export async function getSarees(): Promise<Saree[]> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 300, expire: 60 * 60 * 24 * 30 });

  const url = process.env.SHEET_CSV_URL;
  if (!url) return keepExistingPhotos(sample as Saree[]);

  try {
    const sarees = await readSheet(url);
    lastGood = sarees;
    return keepExistingPhotos(sarees);
  } catch (error) {
    console.error(`[catalog] could not read the sheet: ${(error as Error).message}`);
    if (lastGood) return keepExistingPhotos(lastGood);
    // Throwing keeps the previously cached catalog and pages in place until the sheet reads again.
    throw error;
  }
}

export async function getSaree(slug: string): Promise<Saree | undefined> {
  const sarees = await getSarees();
  return sarees.find((s) => s.slug === slug.toLowerCase());
}

/** Occasion tags in use, as URL slugs: "Bridal" gives "bridal". */
export async function getOccasions(): Promise<{ slug: string; label: string }[]> {
  const sarees = await getSarees();
  const map = new Map<string, string>();
  for (const s of sarees) for (const o of s.occasions) map.set(o.toLowerCase().replace(/\s+/g, "-"), o);
  return [...map].map(([slug, label]) => ({ slug, label }));
}

/**
 * The path if that file is in public/, else undefined, so the page shows the placeholder without
 * asking for a missing file. Re-checked every 5 minutes, like the catalog.
 */
export async function imageIfPresent(src: string): Promise<string | undefined> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 300, expire: 60 * 60 * 24 * 30 });
  const publicImages = path.join(process.cwd(), "public", "images");
  // Where the public folder isn't on disk, assume the file is there and let the image fall back.
  if (!fs.existsSync(publicImages)) return src;
  return fs.existsSync(path.join(process.cwd(), "public", src)) ? src : undefined;
}

/**
 * Sarees with a drape video, in the order of content/videos.json. Where the public folder is on
 * disk the three files are checked; elsewhere they are assumed present (checked at build time).
 */
export async function getVideoSarees(): Promise<VideoSaree[]> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 300, expire: 60 * 60 * 24 * 30 });
  const sarees = sortForDisplay(await getSarees()).map(toCard);
  const publicDir = path.join(process.cwd(), "public");
  const onDisk = fs.existsSync(path.join(publicDir, "images"));
  const exists = (p: string) => !onDisk || fs.existsSync(path.join(publicDir, p));
  return pickVideoSarees(videoOrder.order, sarees, exists);
}
