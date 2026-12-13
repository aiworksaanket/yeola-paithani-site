// node scripts/make-placeholder-videos.mjs
//
// Placeholder drape clips until Sanket films the real ones: for each saree in content/videos.json,
// its first three photos (drape, pallu, border) become an 8-second 9:16 clip: a slow push-in on the
// drape, a pan across the pallu, a drift down the border, with soft crossfades between them.
// Writes the poster, row and full files to public/videos/ (see scripts/video-tools.mjs for sizes).
//
// A saree that already has all three files is skipped, so real clips made with npm run videos are
// never overwritten. --force remakes them all. --only YP-014 makes just one.

import fs from "node:fs";
import path from "node:path";
import { encodeUnder, kb, LIMITS, makePoster, makeRow, outputs, probe } from "./video-tools.mjs";

const root = path.resolve(import.meta.dirname, "..");
const publicDir = path.join(root, "public");
const force = process.argv.includes("--force");
const onlyAt = process.argv.indexOf("--only");
const only = onlyAt > -1 ? process.argv[onlyAt + 1]?.toUpperCase() : null;

const { order } = JSON.parse(fs.readFileSync(path.join(root, "content/videos.json"), "utf8"));
const sarees = JSON.parse(fs.readFileSync(path.join(root, "data/sarees.sample.json"), "utf8"));

const FPS = 30;
const XFADE = 0.6; // seconds of crossfade between shots
const SHOT = (8 + 2 * XFADE) / 3; // three shots, two crossfades, 8 seconds in all
const ease = `(1-cos(PI*min(t/${SHOT},1)))/2`; // slow in, slow out

/**
 * Three shots, each from a 1600 × 2000 photo, worked at twice the output size so slow moves stay smooth.
 *  1. drape: centre 9:16 crop, pushing in from 100% to 110%
 *  2. pallu: panning left to right
 *  3. border: drifting down and to the left
 */
function filterGraph() {
  const out = "720:1280";
  const tidy = `setsar=1,fps=${FPS},format=yuv420p,settb=AVTB`;
  const frames = Math.round(SHOT * FPS);
  return [
    `[0:v]crop=ih*9/16:ih,scale=2880:5120,zoompan=z='1+0.10*on/${frames - 1}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s=720x1280:fps=${FPS},${tidy}[a]`,
    `[1:v]scale=-2:2560,crop=1440:2560:'(iw-1440)*${ease}':0,scale=${out}:flags=lanczos,${tidy}[b]`,
    `[2:v]scale=-2:2800,crop=1440:2560:'(iw-1440)*(0.75-0.5*${ease})':'(ih-2560)*${ease}',scale=${out}:flags=lanczos,${tidy}[c]`,
    `[a][b]xfade=transition=fade:duration=${XFADE}:offset=${(SHOT - XFADE).toFixed(4)}[ab]`,
    `[ab][c]xfade=transition=fade:duration=${XFADE}:offset=${(2 * SHOT - 2 * XFADE).toFixed(4)},format=yuv420p[v]`,
  ].join(";");
}

fs.mkdirSync(path.join(publicDir, "videos"), { recursive: true });
let made = 0;
let failed = 0;

for (const code of order) {
  if (only && code.toUpperCase() !== only) continue;
  const saree = sarees.find((s) => s.code.toUpperCase() === code.toUpperCase());
  const out = outputs(publicDir, code);
  if (!saree) {
    console.log(`✗ ${code}: not in the catalog`);
    failed++;
    continue;
  }
  if (!force && Object.values(out).every((f) => fs.existsSync(f))) {
    console.log(`· ${code}: already has its video files (use --force to remake)`);
    continue;
  }
  const photos = saree.photos.slice(0, 3).map((p) => path.join(publicDir, p));
  const missing = photos.filter((p) => !fs.existsSync(p));
  if (photos.length < 3 || missing.length) {
    console.log(`✗ ${code}: needs its first three photos (${missing.map((p) => path.basename(p)).join(", ") || "fewer than 3 listed"})`);
    failed++;
    continue;
  }
  try {
    const inputs = photos.flatMap((p) => ["-loop", "1", "-framerate", String(FPS), "-t", SHOT.toFixed(4), "-i", p]);
    const full = encodeUnder(out.full, LIMITS.full, () => [...inputs, "-filter_complex", filterGraph(), "-map", "[v]", "-t", "8"], 22);
    const row = makeRow(out.full, out.row);
    const poster = await makePoster(out.full, out.poster);
    const info = probe(out.full);
    console.log(
      `✓ ${code}: full ${info.width}×${info.height} ${info.duration.toFixed(1)} s ${kb(full.bytes)} · row ${kb(row.bytes)} · poster ${kb(poster.bytes)}`,
    );
    made++;
  } catch (error) {
    console.log(`✗ ${code}: ${error.message}`);
    failed++;
  }
}

console.log(`\n${made} made, ${failed} not made.`);
if (failed) process.exitCode = 1;
