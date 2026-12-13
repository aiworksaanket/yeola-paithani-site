// Checks for the "See it drape" video section, the player and the Videos page, run against the built site.
// Usage: node scripts/videos-check.mjs [--site https://…]   (screenshots go to docs/video-screens/)
// With --site it checks that address (e.g. the live site) instead of starting the local build.
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";
import { CHROME, startServer } from "./serve.mjs";

const root = path.resolve(import.meta.dirname, "..");
const shots = path.join(root, process.argv.includes("--site") ? "docs/video-screens/live" : "docs/video-screens");
fs.mkdirSync(shots, { recursive: true });

const results = [];
function check(name, ok, detail = "") {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
}

const siteAt = process.argv.indexOf("--site");
const server = siteAt > -1 ? { url: process.argv[siteAt + 1].replace(/\/$/, ""), stop: () => {} } : await startServer();
const SITE = server.url;
const browser = await chromium.launch({ executablePath: CHROME });
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };

/** Pretend to be on Data Saver or a 2G connection. */
const connectionScript = (saveData, effectiveType) => `
  (() => {
    const proto = window.NetworkInformation && NetworkInformation.prototype;
    if (!proto) return;
    Object.defineProperty(proto, "saveData", { get: () => ${saveData} });
    Object.defineProperty(proto, "effectiveType", { get: () => "${effectiveType}" });
  })();`;
// Record Meta Pixel calls, and keep WhatsApp links from leaving the page.
const pixelScript = `
  window.__fbq = [];
  window.fbq = (...args) => window.__fbq.push(args);
  window.addEventListener("click", (e) => { if (e.target.closest && e.target.closest('a[href*="wa.me"]')) e.preventDefault(); }, true);`;

const playing = (page, scope = "") =>
  page.evaluate((scope) => [...document.querySelectorAll(`${scope} video`)].filter((v) => !v.paused).length, scope);
const videoRequests = (log) => log.filter((u) => u.includes("/videos/"));

async function newPage(opts = {}, init = "") {
  const ctx = await browser.newContext({ ...PHONE, reducedMotion: opts.reduced ? "reduce" : "no-preference", ...(opts.ctx ?? {}) });
  if (init) await ctx.addInitScript(init);
  const page = await ctx.newPage();
  const log = [];
  page.on("request", (r) => log.push(r.url()));
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  return { ctx, page, log, errors };
}

async function toRow(page) {
  await page.locator("#videos-title").scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, document.querySelector("#video-row").getBoundingClientRect().top - 200));
  await page.waitForTimeout(1500);
}

try {
  // ---------------------------------------------------------------- Home at 390 px, normal motion
  {
    const { ctx, page, log, errors } = await newPage({}, pixelScript);
    await page.goto(`${SITE}/`, { waitUntil: "networkidle" });
    await page.waitForTimeout(1000);
    check("first load: no video or poster requested", videoRequests(log).length === 0, videoRequests(log).join(", "));
    check("first load: player code not loaded", !log.some((u) => /VideoPlayer/i.test(u)));

    const order = await page.evaluate(() => {
      const sections = [...document.querySelectorAll("main section")];
      const marquee = sections.findIndex((s) => s.classList.contains("marquee"));
      const videos = sections.findIndex((s) => s.querySelector("#videos-title"));
      return { marquee, videos };
    });
    check("section sits right after the marquee", order.videos === order.marquee + 1, JSON.stringify(order));
    const section = page.locator("section", { has: page.locator("#videos-title") });
    check("eyebrow In motion, heading See it drape", (await section.locator(".eyebrow").innerText()) === "In motion" && (await page.locator("#videos-title").innerText()) === "See it drape");
    check("pause button and View all to /watch", (await section.getByRole("button", { name: "Pause videos" }).count()) === 1 && (await section.getByRole("link", { name: "View all" }).getAttribute("href")) === "/watch");
    const cards = section.locator("#video-row > li");
    const names = await section.locator("#video-row [data-video-box]").count();
    check("8 video cards and a See all videos tile", names === 8 && (await cards.last().innerText()).includes("See all videos") && (await cards.last().locator("a").getAttribute("href")) === "/watch");
    const first = await cards.first().innerText();
    check("card shows name, Pure · YP-014 and price", /Rani pink Pure Paithani/.test(first) && first.includes("Pure · YP-014") && first.includes("₹18,500"), first.replace(/\n/g, " | "));
    const codes = await section.locator("#video-row [translate=no]").allInnerTexts();
    check("sarees in the listed order", codes.join(",") === "YP-014,YP-022,YP-007,YP-071,YP-063,YP-031,YP-045,YP-018", codes.join(","));
    const text = await section.innerText();
    check("no view counts, likes, struck prices or % off", !/\d[\d.,]*\s*[km]?\s*(views?|likes?|watch(es|ed)?)\b|%|\boff\b|sample|demo/i.test(text) && (await section.locator("s, del, strike").count()) === 0);
    const box = await page.evaluate(() => {
      const row = document.querySelector("#video-row");
      const card = row.querySelector("[data-video-box]").getBoundingClientRect();
      const style = getComputedStyle(row);
      return { ratio: card.height / card.width, visible: (row.clientWidth - 16) / (card.width + parseFloat(style.columnGap)), snap: style.scrollSnapType };
    });
    check("cards are 9:16, about 2.2 visible, snapping", Math.abs(box.ratio - 16 / 9) < 0.02 && box.visible > 2.05 && box.visible < 2.35 && box.snap.includes("mandatory"), `ratio ${box.ratio.toFixed(3)}, ${box.visible.toFixed(2)} visible, ${box.snap}`);
    await page.screenshot({ path: path.join(shots, "phone-390-home-before-scroll.jpg"), quality: 80 });

    await toRow(page);
    const posters = log.filter((u) => u.includes("-poster.webp")).length;
    check("near the row: posters load for the first cards only", posters >= 2 && posters <= 5, `${posters} posters`);
    const attrs = await page.evaluate(() => [...document.querySelectorAll("#video-row video")].every((v) => v.muted && v.loop && v.playsInline && v.getAttribute("preload") === "none"));
    check("row videos are muted, loop, playsInline, preload none", attrs);
    const n = await playing(page, "#video-row");
    check("on screen: 1 or 2 clips play", n >= 1 && n <= 2, `${n} playing`);
    await page.screenshot({ path: path.join(shots, "phone-390-home-row.jpg"), quality: 80 });

    // Swipe along the row, sampling how many play.
    let most = 0;
    for (let i = 0; i < 16; i++) {
      await page.evaluate(() => document.querySelector("#video-row").scrollBy({ left: 60 }));
      await page.waitForTimeout(120);
      most = Math.max(most, await playing(page));
    }
    check("never more than 2 clips at once while swiping", most <= 2, `most ${most}`);
    check("cards further along load as the row is swiped", log.filter((u) => u.includes("-poster.webp")).length > posters);
    await page.evaluate(() => document.querySelector("#video-row").scrollTo({ left: 0 }));
    await page.waitForTimeout(600);

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(800);
    check("scrolled away: every clip pauses", (await playing(page)) === 0);
    await toRow(page);

    await page.evaluate(() => {
      Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await page.waitForTimeout(300);
    check("tab hidden: every clip pauses", (await playing(page)) === 0);
    await page.evaluate(() => {
      Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "visible" });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await page.waitForTimeout(500);
    check("tab visible again: clips resume", (await playing(page)) >= 1);

    // Player.
    const card2 = section.getByRole("button", { name: "Watch the video of Haldi yellow bridal Pure Paithani" });
    await card2.click();
    const dialog = page.getByRole("dialog", { name: "Drape videos" });
    await dialog.waitFor();
    await page.waitForTimeout(1600);
    check("player opens at the tapped saree: 2 / 8", (await dialog.locator("[aria-live]").innerText()).includes("2 / 8"));
    check("player: focus on the close button", await page.evaluate(() => document.activeElement?.getAttribute("aria-label") === "Close videos"));
    check("player: row clips paused, one clip playing", (await playing(page, "#video-row")) === 0 && (await playing(page, '[role="dialog"]')) === 1);
    const progress = await dialog.locator(".origin-left").evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a);
    check("player: progress line moves", progress > 0.05, progress.toFixed(2));
    const sheet = await dialog.locator("section").innerText();
    check("player sheet: name, Pure · YP-022, price", sheet.includes("Haldi yellow bridal Pure Paithani") && sheet.includes("Pure · YP-022") && sheet.includes("₹26,000"));
    await page.screenshot({ path: path.join(shots, "phone-390-player.jpg"), quality: 80 });

    let inside = true;
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press("Tab");
      inside &&= await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'));
    }
    check("player: Tab stays inside", inside);
    await dialog.locator("[data-close]").focus();
    await page.keyboard.press("ArrowDown");
    await page.waitForTimeout(900);
    const c3 = await dialog.locator("[aria-live]").innerText();
    await page.keyboard.press("ArrowUp");
    await page.waitForTimeout(900);
    const c2 = await dialog.locator("[aria-live]").innerText();
    check("arrow keys: next 3 / 8, previous 2 / 8", c3.includes("3 / 8") && c2.includes("2 / 8"), `${c3} then ${c2}`);
    // A swipe up is a scroll of the clip track.
    await dialog.locator(".snap-y").evaluate((el) => el.scrollTo({ top: el.clientHeight * 3 }));
    await page.waitForTimeout(900);
    check("swipe: moves to 4 / 8", (await dialog.locator("[aria-live]").innerText()).includes("4 / 8"));
    check("player: still one clip playing after moving", (await playing(page)) === 1);
    await dialog.locator(".snap-y").evaluate((el) => el.scrollTo({ top: el.clientHeight }));
    await page.waitForTimeout(900);

    const wa = dialog.getByRole("link", { name: "Ask on WhatsApp" });
    await wa.click();
    const href = decodeURIComponent((await wa.getAttribute("href")) ?? "");
    const fbq = await page.evaluate(() => window.__fbq);
    check("Ask on WhatsApp: message names YP-022", href.startsWith("https://wa.me/") && href.includes("YP-022 Haldi yellow bridal Pure Paithani"), href.slice(0, 120));
    check("Ask on WhatsApp: Contact event sent", fbq.some((c) => c[0] === "track" && c[1] === "Contact" && c[2]?.content_ids?.[0] === "YP-022"));
    const add = dialog.getByRole("button", { name: /Add to shortlist|In your shortlist/ });
    await add.click();
    const list = await page.evaluate(() => JSON.parse(localStorage.getItem("yp-shortlist") || "[]"));
    check("Add to shortlist: saved, button pressed", list.includes("yp-022") && (await add.getAttribute("aria-pressed")) === "true");
    check("View saree links to /s/yp-022", (await dialog.getByRole("link", { name: "View saree" }).getAttribute("href")) === "/s/yp-022");

    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "detached" });
    check("Escape closes; focus back on the card; still on Home", (await page.evaluate(() => document.activeElement?.getAttribute("aria-label"))) === "Watch the video of Haldi yellow bridal Pure Paithani" && new URL(page.url()).pathname === "/");
    await page.waitForTimeout(300);
    check("card heart shows the saree is shortlisted", (await section.getByRole("button", { name: /Remove Haldi yellow/ }).count()) === 1);

    await card2.click();
    await dialog.waitFor();
    await page.goBack();
    await dialog.waitFor({ state: "detached" });
    check("phone back button closes the player and stays on Home", new URL(page.url()).pathname === "/");

    await card2.click();
    await dialog.waitFor();
    await dialog.getByRole("link", { name: "View saree" }).click();
    await page.waitForURL("**/s/yp-022");
    await page.goBack();
    await page.waitForURL((u) => new URL(u).pathname === "/");
    await page.waitForTimeout(500);
    check("View saree opens the saree; back returns to Home in one step", (await dialog.count()) === 0);
    check("no page errors", errors.length === 0, errors.join(" | "));
    await ctx.close();
  }

  // ---------------------------------------------------------------- Slow connection: quick swipes
  {
    const { ctx, page } = await newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 200_000, uploadThroughput: 90_000 });
    await page.goto(`${SITE}/`, { waitUntil: "load" });
    await toRow(page);
    await page.getByRole("button", { name: "Watch the video of Haldi yellow bridal Pure Paithani" }).click();
    const dialog = page.getByRole("dialog", { name: "Drape videos" });
    await dialog.waitFor();
    await page.waitForTimeout(800);
    await page.keyboard.press("ArrowDown");
    await page.waitForTimeout(150);
    await page.keyboard.press("ArrowDown");
    await page.waitForTimeout(2500);
    check("slow connection: two quick swipes, the player keeps playing", (await playing(page, '[role="dialog"]')) === 1 && (await dialog.getByRole("button", { name: "Pause video" }).count()) === 1);
    await ctx.close();
  }

  // ---------------------------------------------------------------- Pause is remembered
  {
    const { ctx, page } = await newPage();
    await page.goto(`${SITE}/`, { waitUntil: "networkidle" });
    await toRow(page);
    await page.getByRole("button", { name: "Pause videos" }).click();
    await page.waitForTimeout(300);
    check("Pause: every clip stops, button reads Play videos", (await playing(page)) === 0 && (await page.getByRole("button", { name: "Play videos" }).count()) === 1);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    await toRow(page);
    check("after Pause: nothing plays by itself on return", (await playing(page)) === 0);
    await page.reload({ waitUntil: "networkidle" });
    await toRow(page);
    check("after Pause: still paused after a reload", (await playing(page)) === 0);
    await page.goto(`${SITE}/watch`, { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);
    check("after Pause: the Videos page stays still too", (await playing(page)) === 0);
    await page.getByRole("button", { name: "Play videos" }).click();
    await page.waitForTimeout(1000);
    check("Play: clips play again, two at most", (await playing(page)) >= 1 && (await playing(page)) <= 2);
    await ctx.close();
  }

  // ---------------------------------------------------------------- Reduced motion, Data Saver, 2G
  for (const [tag, opts, init] of [
    ["reduced motion", { reduced: true }, ""],
    ["Data Saver", {}, connectionScript(true, "4g")],
    ["2G", {}, connectionScript(false, "2g")],
  ]) {
    const { ctx, page, log } = await newPage(opts, init);
    await page.goto(`${SITE}/`, { waitUntil: "networkidle" });
    await toRow(page);
    const mp4 = log.filter((u) => u.endsWith(".mp4"));
    check(`${tag}: posters only, no clip plays or downloads`, (await playing(page)) === 0 && mp4.length === 0 && log.some((u) => u.includes("-poster.webp")), mp4.join(", "));
    check(`${tag}: button offers Play videos`, (await page.getByRole("button", { name: "Play videos" }).count()) === 1);
    if (tag === "reduced motion") {
      await page.screenshot({ path: path.join(shots, "phone-390-home-row-reduced-motion.jpg"), quality: 80 });
      await page.getByRole("button", { name: "Watch the video of Rani pink Pure Paithani" }).click();
      const dialog = page.getByRole("dialog", { name: "Drape videos" });
      await dialog.waitFor();
      await page.waitForTimeout(800);
      check(`${tag}: player waits with a Play button`, (await playing(page)) === 0 && (await dialog.getByRole("button", { name: "Play video" }).count()) === 1);
      await dialog.getByRole("button", { name: "Play video" }).click();
      await page.waitForTimeout(800);
      check(`${tag}: Play in the player starts that clip`, (await playing(page)) === 1);
    }
    await ctx.close();
  }

  // ---------------------------------------------------------------- Videos page opened directly
  {
    const { ctx, page, log } = await newPage();
    await page.goto(`${SITE}/watch`, { waitUntil: "networkidle" });
    await page.waitForTimeout(1500);
    check("Videos page: nothing plays or downloads before the first scroll or touch", (await playing(page)) === 0 && !log.some((u) => u.endsWith(".mp4")));
    await page.mouse.wheel(0, 40);
    await page.waitForTimeout(1500);
    const n = await playing(page);
    check("Videos page: after a scroll, two clips play at most", n >= 1 && n <= 2, `${n} playing`);
    await ctx.close();
  }

  // ---------------------------------------------------------------- Videos page and menu
  {
    const { ctx, page, errors } = await newPage();
    await page.goto(`${SITE}/`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Open menu" }).click();
    const menuLink = page.getByRole("dialog", { name: "Menu" }).getByRole("link", { name: "Videos" });
    check("menu has Videos with the shop links", (await menuLink.getAttribute("href")) === "/watch");
    await menuLink.click();
    await page.waitForURL("**/watch");
    await page.waitForTimeout(1500);
    check("Videos page: heading and 8 cards", (await page.locator("h1").innerText()) === "Videos" && (await page.locator("[data-video-box]").count()) === 8);
    const n = await playing(page);
    check("Videos page: two clips play at most", n >= 1 && n <= 2, `${n} playing`);
    await page.screenshot({ path: path.join(shots, "phone-390-watch.jpg"), quality: 80 });
    await page.evaluate(() => window.scrollTo(0, 900));
    await page.waitForTimeout(1200);
    check("Videos page: still two at most after scrolling", (await playing(page)) <= 2);
    check("footer lists Videos under Shop", (await page.locator("footer nav[aria-labelledby=footer-shop] a[href='/watch']").count()) === 1);
    check("Videos page: no page errors", errors.length === 0, errors.join(" | "));
    await ctx.close();
  }

  // ---------------------------------------------------------------- Desktop
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    await page.goto(`${SITE}/`, { waitUntil: "networkidle" });
    check("desktop: header nav has Videos", (await page.locator("header nav a[href='/watch']").count()) === 1);
    await toRow(page);
    const desk = await page.evaluate(() => {
      const row = document.querySelector("#video-row");
      const r = row.getBoundingClientRect();
      const onScreen = [...row.querySelectorAll("[data-video-box]")].filter((b) => {
        const c = b.getBoundingClientRect();
        const w = Math.min(c.right, r.right) - Math.max(c.left, r.left);
        const h = Math.min(c.bottom, innerHeight) - Math.max(c.top, 0);
        return w > 0 && h > 0 && (w * h) / (c.width * c.height) >= 0.6;
      }).length;
      return { onScreen, playing: [...row.querySelectorAll("video")].filter((v) => !v.paused).length };
    });
    check("desktop: row arrows; every card on screen plays (6 at most)", (await page.locator("button[aria-controls=video-row]").count()) === 2 && desk.playing === Math.min(6, desk.onScreen) && desk.playing >= 4, `${desk.playing} playing of ${desk.onScreen} on screen`);
    await page.locator("button[aria-controls=video-row]").last().click();
    await page.waitForTimeout(1200);
    check("desktop: after the next arrow, still 6 at most", (await playing(page, "#video-row")) <= 6);
    await page.screenshot({ path: path.join(shots, "desktop-1280-home-row.jpg"), quality: 80 });
    await page.getByRole("button", { name: "Watch the video of Wine Pure Paithani with lotus pallu" }).click();
    const dialog = page.getByRole("dialog", { name: "Drape videos" });
    await dialog.waitFor();
    await page.waitForTimeout(1200);
    await dialog.getByRole("button", { name: "Next video" }).click();
    await page.waitForTimeout(900);
    check("desktop: player next button moves to 4 / 8", (await dialog.locator("[aria-live]").innerText()).includes("4 / 8"));
    await page.screenshot({ path: path.join(shots, "desktop-1280-player.jpg"), quality: 80 });
    await ctx.close();
  }
} catch (error) {
  check("script ran to the end", false, error.message.split("\n")[0]);
} finally {
  await browser.close();
  server.stop();
}

const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exitCode = failed ? 1 : 0;
