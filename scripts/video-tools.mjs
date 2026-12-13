// Shared by npm run videos and scripts/make-placeholder-videos.mjs.
//
// Every saree with a video gets three files in public/videos/, named from its code:
//   yp-014-poster.webp  360 × 640, under 40 KB   the still shown before the clip plays
//   yp-014-row.mp4      360 × 640, under 450 KB  muted, for the Home row and the Videos page
//   yp-014.mp4          720 × 1280, under 1.5 MB muted, for the full-screen player
// ffmpeg comes from the ffmpeg-static package inside this project (nothing is installed globally).

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import ffmpegPath from "ffmpeg-static";
import sharp from "sharp";

export const LIMITS = { poster: 40_000, row: 450_000, full: 1_500_000 };
export const SIZES = { row: [360, 640], full: [720, 1280] };

export function ffmpeg(args, { quiet = true } = {}) {
  if (!ffmpegPath || !fs.existsSync(ffmpegPath)) {
    throw new Error("ffmpeg is missing. Run npm install in the project folder (it comes with the ffmpeg-static package).");
  }
  const res = spawnSync(ffmpegPath, ["-hide_banner", "-y", ...(quiet ? ["-loglevel", "error"] : []), ...args], {
    encoding: "buffer",
    maxBuffer: 256 * 1024 * 1024,
  });
  if (res.status !== 0) throw new Error(`ffmpeg failed: ${res.stderr.toString().trim().split("\n").slice(-4).join("\n")}`);
  return res.stdout;
}

/** Width, height, duration (seconds) and whether there is a sound track, read from ffmpeg's report. */
export function probe(file) {
  const res = spawnSync(ffmpegPath, ["-hide_banner", "-i", file], { encoding: "utf8" });
  const text = res.stderr;
  const size = text.match(/Video: .*?(\d{2,5})x(\d{2,5})/);
  const dur = text.match(/Duration: (\d+):(\d+):([\d.]+)/);
  return {
    width: size ? Number(size[1]) : 0,
    height: size ? Number(size[2]) : 0,
    duration: dur ? Number(dur[1]) * 3600 + Number(dur[2]) * 60 + Number(dur[3]) : 0,
    audio: /Stream #.*Audio:/.test(text),
  };
}

const H264 = ["-c:v", "libx264", "-preset", "slow", "-pix_fmt", "yuv420p", "-profile:v", "high", "-r", "30", "-g", "60", "-movflags", "+faststart", "-an"];

/**
 * Encode with ffmpeg, raising the compression step by step until the file is under its size limit.
 * makeArgs(crf) returns the ffmpeg arguments without the output file.
 */
export function encodeUnder(out, limit, makeArgs, startCrf) {
  for (let crf = startCrf; crf <= startCrf + 14; crf += 2) {
    ffmpeg([...makeArgs(crf), ...H264, "-crf", String(crf), out]);
    const bytes = fs.statSync(out).size;
    if (bytes <= limit) return { bytes, crf };
  }
  throw new Error(`${path.basename(out)} stays over ${Math.round(limit / 1000)} KB; try a shorter or calmer clip`);
}

/** The row version: the full clip scaled to 360 × 640, first 8 seconds. */
export function makeRow(full, out) {
  const [w, h] = SIZES.row;
  return encodeUnder(out, LIMITS.row, () => ["-i", full, "-t", "8", "-vf", `scale=${w}:${h}:flags=lanczos,setsar=1`], 26);
}

/** The poster: the clip's first frame, 360 × 640 WebP under 40 KB. */
export async function makePoster(full, out) {
  const png = ffmpeg(["-i", full, "-frames:v", "1", "-f", "image2pipe", "-c:v", "png", "pipe:1"]);
  const [w, h] = SIZES.row;
  for (let quality = 78; quality >= 30; quality -= 6) {
    const buf = await sharp(png).resize(w, h, { fit: "cover" }).webp({ quality, effort: 6 }).toBuffer();
    if (buf.length <= LIMITS.poster) {
      fs.writeFileSync(out, buf);
      return { bytes: buf.length, quality };
    }
  }
  throw new Error(`${path.basename(out)} stays over 40 KB`);
}

export function outputs(publicDir, code) {
  const base = path.join(publicDir, "videos", code.toLowerCase());
  return { poster: `${base}-poster.webp`, row: `${base}-row.mp4`, full: `${base}.mp4` };
}

export function kb(bytes) {
  return `${Math.round(bytes / 1000)} KB`;
}
