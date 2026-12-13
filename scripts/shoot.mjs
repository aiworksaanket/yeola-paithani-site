// Usage: node scripts/shoot.mjs <outDir> <width>[,<width>...] <path> [<path>...]
// Full-page screenshots of the built site. Add "@fold" after a path for the first viewport only.
import fs from "node:fs";
import { chromium } from "playwright-core";
import { CHROME, startServer } from "./serve.mjs";

const [outDir, widthsArg, ...paths] = process.argv.slice(2);
const widths = widthsArg.split(",").map(Number);
fs.mkdirSync(outDir, { recursive: true });
const server = await startServer();
const browser = await chromium.launch({ executablePath: CHROME });
try {
  for (const width of widths) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, deviceScaleFactor: 1, isMobile: width < 768, hasTouch: width < 768 });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
    for (const raw of paths) {
      const fold = raw.endsWith("@fold");
      const p = raw.replace(/@fold$/, "");
      await page.goto(server.url + p, { waitUntil: "networkidle" });
      if (!fold) {
        // Scroll through so lazy photos load before the full-page capture.
        const height = await page.evaluate(() => document.body.scrollHeight);
        for (let y = 0; y < height; y += 600) await page.mouse.wheel(0, 600);
        await page.waitForLoadState("networkidle");
        await page.evaluate(() => window.scrollTo(0, 0));
      }
      await page.waitForTimeout(250);
      const name = `${(p.replace(/[/?=&]+/g, "_").replace(/^_|_$/g, "") || "home")}-${width}${fold ? "-fold" : ""}.png`;
      await page.screenshot({ path: `${outDir}/${name}`, fullPage: !fold });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      console.log(`${name}${overflow > 0 ? `  HORIZONTAL OVERFLOW ${overflow}px` : ""}`);
    }
    if (errors.length) console.log(`console errors at ${width}:`, [...new Set(errors)].join("\n  "));
    await ctx.close();
  }
} finally {
  await browser.close();
  server.stop();
}
