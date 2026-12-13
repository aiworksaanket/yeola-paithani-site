// npm run photos
//
// Takes raw images saved in photos-inbox/ under their final names (hero.png, yp-014-1.png,
// story/loom.png, brides/bride-1.png …), center-crops each to 4:5, resizes to 1600 × 2000,
// and saves an sRGB JPEG under 600 KB in the right public/images folder. Plain white or black bars
// on two opposite edges (letterboxing) are trimmed first.
// Then reports which of the site's images are still missing.
//
// Options: --force (redo files that are already up to date), --inbox <dir>, --out <public dir>.
// The inbox files are never changed or deleted.

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const arg = (name) => {
  const i = process.argv.indexOf(name);
  return i > -1 ? process.argv[i + 1] : undefined;
};
const inbox = path.resolve(arg("--inbox") ?? path.join(root, "photos-inbox"));
const publicDir = path.resolve(arg("--out") ?? path.join(root, "public"));
const force = process.argv.includes("--force");

const WIDTH = 1600;
const HEIGHT = 2000;
const MAX_BYTES = 600 * 1024;
const INPUT_TYPES = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".tif", ".tiff"]);

// ---- Every image the site uses: the fixed slots plus 5 photos per saree. ----
const slots = JSON.parse(fs.readFileSync(path.join(root, "content/images.json"), "utf8"));
const sarees = JSON.parse(fs.readFileSync(path.join(root, "data/sarees.sample.json"), "utf8"));
const groups = [
  ["Home", [slots.hero]],
  ...sarees.map((s) => [`${s.code} ${s.name}`, s.photos]),
  ["Our Story and Home loom", [slots.loom, slots.shop, ...slots.steps, slots.loomStill]],
  ["Brides", slots.brides],
];
const targets = groups.flatMap(([, list]) => list);

// Accepted inbox names for each target: "sarees/yp-014-1", "yp-014-1", "story/loom", "hero" …
const byName = new Map();
for (const t of targets) {
  const key = t.replace(/^\/images\//, "").replace(/\.jpg$/, "").toLowerCase();
  byName.set(key, t);
  if (key.startsWith("sarees/")) byName.set(key.slice("sarees/".length), t);
}

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) return walk(full);
    return e.name.startsWith(".") || e.name.toLowerCase() === "readme.md" ? [] : [full];
  });
}

// Pure white or pure black bars on two opposite edges (letterboxing from the image generator).
// A real backdrop is never this flat, so these are trimmed before the 4:5 crop.
async function findBars(input) {
  const { data, info } = await sharp(input).rotate().greyscale().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const flat = (get, n) => {
    let min = 255, max = 0;
    for (let i = 0; i < n; i++) {
      const v = get(i);
      if (v < min) min = v;
      if (v > max) max = v;
    }
    return min >= 248 || max <= 7;
  };
  const row = (y) => flat((x) => data[y * w + x], w);
  const col = (x) => flat((y) => data[y * w + x], h);
  const run = (test, n) => {
    let k = 0;
    while (k < n && test(k)) k++;
    return k;
  };
  let top = run(row, h), bottom = run((k) => row(h - 1 - k), h);
  let left = run(col, w), right = run((k) => col(w - 1 - k), w);
  const min = (n) => Math.round(n * 0.02);
  if (!(top >= min(h) && bottom >= min(h)) || top + bottom >= h) top = bottom = 0;
  if (!(left >= min(w) && right >= min(w)) || left + right >= w) left = right = 0;
  if (!top && !left) return null;
  return { left, top, width: w - left - right, height: h - top - bottom };
}

async function encode(input) {
  const bars = await findBars(input);
  let base = sharp(input, { failOn: "error" }).rotate(); // respect camera orientation
  if (bars) base = base.extract(bars);
  base = base
    .resize(WIDTH, HEIGHT, { fit: "cover", position: "centre" }) // 2:3 loses equal parts top and bottom
    .toColourspace("srgb")
    .withIccProfile("srgb");
  for (let quality = 84; quality >= 50; quality -= 4) {
    const buffer = await base.clone().jpeg({ quality, mozjpeg: true, chromaSubsampling: "4:2:0" }).toBuffer();
    if (buffer.length <= MAX_BYTES) return { buffer, quality, bars };
  }
  throw new Error("could not get it under 600 KB");
}

const done = [];
const skipped = [];
const unknown = [];
const failed = [];
const upscaled = [];
const trimmed = [];
const claimed = new Map();

fs.mkdirSync(inbox, { recursive: true });
for (const file of walk(inbox)) {
  const rel = path.relative(inbox, file);
  const ext = path.extname(file).toLowerCase();
  const key = rel.slice(0, -ext.length).split(path.sep).join("/").toLowerCase();
  const target = INPUT_TYPES.has(ext) ? byName.get(key) : undefined;
  if (!target) {
    unknown.push(rel);
    continue;
  }
  if (claimed.has(target)) {
    failed.push(`${rel}: same image as ${claimed.get(target)}, skipped`);
    continue;
  }
  claimed.set(target, rel);
  const out = path.join(publicDir, target);
  if (!force && fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(file).mtimeMs) {
    skipped.push(rel);
    continue;
  }
  try {
    const meta = await sharp(file).metadata();
    const { buffer, quality, bars } = await encode(file);
    if (bars) trimmed.push(`${rel} (plain bars removed, kept ${bars.width}×${bars.height})`);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, buffer);
    // How much of the source the 4:5 crop keeps, and whether it had to be enlarged.
    const w = bars?.width ?? meta.autoOrient?.width ?? meta.width;
    const h = bars?.height ?? meta.autoOrient?.height ?? meta.height;
    const scale = Math.max(WIDTH / w, HEIGHT / h);
    if (scale > 1.01) upscaled.push(`${rel} (${w}×${h}, enlarged ${scale.toFixed(2)}×)`);
    done.push(`${rel} → public${target}  ${Math.round(buffer.length / 1024)} KB, quality ${quality}`);
  } catch (error) {
    failed.push(`${rel}: ${error.message}`);
  }
}

// Next.js keeps resized copies of each photo for hours, keyed by its address, so a replaced file
// would keep showing the old picture locally. Clear that cache whenever a photo was saved.
const imageCache = path.join(root, ".next", "cache", "images");
if (done.length && fs.existsSync(imageCache)) fs.rmSync(imageCache, { recursive: true, force: true });

// ---- Report ----
const line = (s = "") => console.log(s);
line(`Inbox: ${path.relative(root, inbox) || inbox}`);
if (done.length) {
  line(`\nSaved ${done.length}:`);
  for (const d of done) line(`  ${d}`);
}
if (skipped.length) line(`\nAlready up to date: ${skipped.length} (use --force to redo)`);
if (upscaled.length) {
  line(`\nEnlarged to reach 1600 × 2000 (fine for the demo; larger sources look sharper):`);
  for (const u of upscaled) line(`  ${u}`);
}
if (trimmed.length) {
  line(`\nPlain white or black bars trimmed before cropping:`);
  for (const t of trimmed) line(`  ${t}`);
}
if (unknown.length) {
  line(`\nNot used, the name doesn't match any image (see docs/PHOTO-LIST.md):`);
  for (const u of unknown) line(`  ${u}`);
}
if (failed.length) {
  line(`\nProblems:`);
  for (const f of failed) line(`  ${f}`);
}

const missing = groups
  .map(([label, list]) => [label, list.filter((t) => !fs.existsSync(path.join(publicDir, t)))])
  .filter(([, list]) => list.length);
const missingCount = missing.reduce((n, [, list]) => n + list.length, 0);
line(`\n${targets.length - missingCount} of ${targets.length} images are in place.`);
if (missingCount) {
  line(`Still missing ${missingCount} (the site shows the placeholder for these):`);
  for (const [label, list] of missing) {
    line(`  ${label}: ${list.map((t) => path.basename(t)).join(", ")}`);
  }
}
line(`\nRestart \`npm run dev\`, or run \`npm run build\` again, to see new photos.`);
process.exit(failed.length ? 1 : 0);
