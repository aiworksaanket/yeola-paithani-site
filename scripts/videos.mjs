// npm run videos
//
// Turns real drape clips into the three files the site plays. Save each clip in videos-inbox/
// named by the saree's code (yp-014.mp4, YP-014.mov …), straight from the phone. For each one:
//   - crops to tall 9:16 from the centre and scales to 720 × 1280, first 15 seconds, sound removed
//   - makes the 360 × 640 row version (first 8 seconds) and the poster from the first frame
//   - squeezes each file under its size limit (1.5 MB, 450 KB, 40 KB)
// The new files replace any placeholder clip for that saree. The inbox files are never changed.
// Then it lists codes that have files but aren't in content/videos.json, so they can be added.
//
// Options: --force (redo clips whose files are newer than the inbox file), --inbox <dir>.

import fs from "node:fs";
import path from "node:path";
import { encodeUnder, kb, LIMITS, makePoster, makeRow, outputs, probe, SIZES } from "./video-tools.mjs";

const root = path.resolve(import.meta.dirname, "..");
const arg = (name) => {
  const i = process.argv.indexOf(name);
  return i > -1 ? process.argv[i + 1] : undefined;
};
const inbox = path.resolve(arg("--inbox") ?? path.join(root, "videos-inbox"));
const publicDir = path.join(root, "public");
const force = process.argv.includes("--force");
const TYPES = new Set([".mp4", ".mov", ".m4v", ".webm", ".mkv", ".3gp"]);
const MAX_SECONDS = 15;

const sarees = JSON.parse(fs.readFileSync(path.join(root, "data/sarees.sample.json"), "utf8"));
const known = new Set(sarees.map((s) => s.code.toUpperCase()));
const { order } = JSON.parse(fs.readFileSync(path.join(root, "content/videos.json"), "utf8"));
const listed = new Set(order.map((c) => c.toUpperCase()));

const files = fs.existsSync(inbox)
  ? fs.readdirSync(inbox).filter((f) => !f.startsWith(".") && TYPES.has(path.extname(f).toLowerCase()))
  : [];
if (!files.length) {
  console.log(`No clips in ${path.relative(root, inbox) || inbox}/. Save them there named by code, e.g. yp-014.mp4.`);
}

fs.mkdirSync(path.join(publicDir, "videos"), { recursive: true });
const [w, h] = SIZES.full;
let made = 0;
let failed = 0;
const notListed = [];

for (const file of files) {
  const input = path.join(inbox, file);
  const code = path.basename(file, path.extname(file)).toUpperCase();
  if (!known.has(code)) {
    console.log(`✗ ${file}: no saree with code ${code} (name the file by its code, e.g. yp-014.mp4)`);
    failed++;
    continue;
  }
  const out = outputs(publicDir, code);
  const inputTime = fs.statSync(input).mtimeMs;
  const upToDate = Object.values(out).every((f) => fs.existsSync(f) && fs.statSync(f).mtimeMs > inputTime);
  if (upToDate && !force) {
    console.log(`· ${code}: up to date`);
  } else {
    try {
      const src = probe(input);
      if (!src.width) throw new Error("no video track found");
      const full = encodeUnder(
        out.full,
        LIMITS.full,
        () => ["-i", input, "-t", String(MAX_SECONDS), "-vf", `scale=${w}:${h}:force_original_aspect_ratio=increase:flags=lanczos,crop=${w}:${h},setsar=1`],
        23,
      );
      const row = makeRow(out.full, out.row);
      const poster = await makePoster(out.full, out.poster);
      const note = src.duration > MAX_SECONDS ? ` (first ${MAX_SECONDS} s of ${Math.round(src.duration)} s)` : "";
      console.log(`✓ ${code}: full ${kb(full.bytes)}${note} · row ${kb(row.bytes)} · poster ${kb(poster.bytes)}`);
      made++;
    } catch (error) {
      console.log(`✗ ${code}: ${error.message}`);
      failed++;
      continue;
    }
  }
  if (!listed.has(code)) notListed.push(code);
}

if (files.length) console.log(`\n${made} made, ${failed} not made.`);
if (notListed.length) {
  console.log(`\nNot shown yet: add ${notListed.map((c) => `"${c}"`).join(", ")} to the list in content/videos.json (in the order to show them).`);
}
if (failed) process.exitCode = 1;
