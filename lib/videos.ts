/**
 * Drape videos: which sarees get one, and where their files live. Pure, so it is unit-tested.
 *
 * Each saree in content/videos.json has three files in public/videos/, named from its code:
 *   yp-014-poster.webp  360 × 640 still, shown until the clip plays
 *   yp-014-row.mp4      360 × 640, small, for the Home row and the Videos page
 *   yp-014.mp4          720 × 1280, for the full-screen player
 */
import type { CardSaree } from "@/lib/types";

export type VideoFiles = { poster: string; row: string; full: string };
export type VideoSaree = CardSaree & { videos: VideoFiles };

export function videoFiles(code: string): VideoFiles {
  const base = `/videos/${code.trim().toLowerCase()}`;
  return { poster: `${base}-poster.webp`, row: `${base}-row.mp4`, full: `${base}.mp4` };
}

/**
 * The sarees to show, in the order listed. Codes that aren't in the catalog, sarees that are Sold,
 * and sarees missing any of their three files are left out, so a card never shows a broken video.
 */
export function pickVideoSarees(order: string[], sarees: CardSaree[], exists: (publicPath: string) => boolean): VideoSaree[] {
  const byCode = new Map(sarees.map((s) => [s.code.toLowerCase(), s]));
  const seen = new Set<string>();
  const picked: VideoSaree[] = [];
  for (const raw of order) {
    const code = raw.trim().toLowerCase();
    if (!code || seen.has(code)) continue;
    seen.add(code);
    const saree = byCode.get(code);
    if (!saree || saree.status === "Sold") continue;
    const videos = videoFiles(saree.code);
    if (!exists(videos.poster) || !exists(videos.row) || !exists(videos.full)) continue;
    picked.push({ ...saree, videos });
  }
  return picked;
}
