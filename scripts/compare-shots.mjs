// Saves phone and desktop screenshots of Home, a saree page and the footer, for before/after comparisons.
// Usage: node scripts/compare-shots.mjs <before|after> [baseUrl]
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";

const label = process.argv[2] || "after";
const base = process.argv[3] || "http://localhost:3108";
const out = `docs/gehen2-screens/${label}`;
mkdirSync(out, { recursive: true });
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const b = await chromium.launch({ executablePath: CHROME });
for (const [vp, w, h, mob] of [["phone", 390, 844, true], ["desktop", 1440, 900, false]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: mob, hasTouch: mob, deviceScaleFactor: mob ? 2 : 1, reducedMotion: "reduce" });
  const p = await ctx.newPage();
  for (const [name, path] of [["home", "/"], ["saree", "/s/yp-014"]]) {
    await p.goto(base + path, { waitUntil: "networkidle" });
    // Scroll through so lazy images load, then back to the top.
    const H = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += 600) { await p.evaluate((v) => window.scrollTo(0, v), y); await p.waitForTimeout(120); }
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.waitForTimeout(1500);
    await p.screenshot({ path: `${out}/${vp}-${name}.jpg`, fullPage: true, quality: 72 });
    if (name === "home") {
      const foot = p.locator("[data-site-end]").first();
      const el = (await foot.count()) ? foot : p.locator("footer").first();
      await el.scrollIntoViewIfNeeded();
      await p.waitForTimeout(500);
      await el.screenshot({ path: `${out}/${vp}-footer.jpg`, quality: 80 });
    }
  }
  await ctx.close();
}
await b.close();
console.log(`saved to ${out}`);
