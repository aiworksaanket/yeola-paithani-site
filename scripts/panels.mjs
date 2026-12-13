// Checks for the redesign's panels (docs/GEHEN-REDESIGN-SPEC.md part 9, checks 2, 6 and 7), run against the built site.
// Usage: node scripts/panels.mjs
import { chromium } from "playwright-core";
import { CHROME, startServer } from "./serve.mjs";

const results = [];
function check(name, ok, detail = "") {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail && !ok ? `\n      ${detail}` : ""}`);
}

const server = await startServer();
const SITE = server.url;
const browser = await chromium.launch({ executablePath: CHROME });

/** A one-finger (or two-finger) touch drag, sent as pointer events like a phone sends them. */
async function drag(page, selector, paths) {
  await page.evaluate(
    async ({ selector, paths }) => {
      const el = document.querySelector(selector);
      const fire = (type, id, [x, y]) =>
        el.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: "touch", clientX: x, clientY: y, bubbles: true, isPrimary: id === 1 }));
      paths.forEach((p, i) => fire("pointerdown", i + 1, p[0]));
      const steps = paths[0].length;
      for (let s = 1; s < steps; s++) {
        paths.forEach((p, i) => fire("pointermove", i + 1, p[s]));
        await new Promise((r) => setTimeout(r, 16));
      }
      paths.forEach((p, i) => fire("pointerup", i + 1, p[steps - 1]));
    },
    { selector, paths },
  );
}
const line = (x0, y0, x1, y1, n = 8) => Array.from({ length: n + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n]);
const focused = (page, locator) => locator.evaluate((el) => el === document.activeElement);

try {
  for (const reduced of [false, true]) {
    const tag = reduced ? "[reduced motion]" : "[390px]";
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: reduced ? "reduce" : "no-preference" });
    const page = await ctx.newPage();
    await page.goto(`${SITE}/`, { waitUntil: "networkidle" });

    // Menu drawer: focus is trapped, a swipe left closes it.
    const menuBtn = page.getByRole("button", { name: "Open menu" });
    await menuBtn.click();
    const menu = page.getByRole("dialog", { name: "Menu" });
    await menu.waitFor();
    await page.waitForTimeout(400);
    let inside = true;
    for (let i = 0; i < 25; i++) {
      await page.keyboard.press("Tab");
      inside &&= await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'));
    }
    check(`${tag} menu: Tab stays inside the drawer`, inside);
    const slide = await page.locator(".sheet-panel").evaluate((el) => getComputedStyle(el).transitionDuration);
    check(`${tag} menu: ${reduced ? "no slide" : "slides in over 320 ms"}`, reduced ? parseFloat(slide) < 0.001 : slide.startsWith("0.32"), slide);
    await drag(page, ".sheet-panel", [line(300, 400, 60, 410)]);
    await menu.waitFor({ state: "detached" });
    check(`${tag} menu: swipe left closes it, focus back on the menu button`, await focused(page, menuBtn));
    await menuBtn.click();
    await menu.waitFor();
    await page.locator(".scrim").click({ position: { x: 380, y: 400 } });
    await menu.waitFor({ state: "detached" });
    check(`${tag} menu: a tap on the scrim closes it`, true);

    // Search panel: "mor" and "yp-0".
    const searchBtn = page.getByRole("button", { name: "Search sarees" });
    await searchBtn.click();
    const panel = page.getByRole("dialog", { name: "Search sarees" });
    await panel.waitFor();
    await page.waitForTimeout(300);
    const field = panel.getByRole("searchbox");
    check(`${tag} search: the field gets focus`, await focused(page, field));
    await field.fill("mor");
    const sugg = await panel.locator("section button").allInnerTexts();
    const bold = await panel.locator("section button b").first().innerText();
    const rows = await panel.getByRole("tabpanel", { name: "Sarees" }).getByRole("link").count();
    check(`${tag} search "mor": suggestions with the typed part in bold, saree rows`, sugg.some((s) => s.startsWith("Mor")) && bold.toLowerCase() === "mor" && rows >= 3 && rows <= 5, `${sugg.join(" | ")}; bold "${bold}"; rows ${rows}`);
    await panel.getByRole("tab", { name: "Collections" }).click();
    const cols = await panel.getByRole("tabpanel", { name: "Collections" }).getByRole("link").allInnerTexts();
    check(`${tag} search "mor": Collections tab lists matching motifs`, cols.some((c) => c.includes("Mor")), cols.join(" | "));
    await field.fill("yp-0");
    await panel.getByRole("tab", { name: "Sarees" }).click();
    const ypRows = await panel.getByRole("tabpanel", { name: "Sarees" }).getByRole("link").count();
    const viewAll = await panel.getByRole("link", { name: "View all results" }).getAttribute("href");
    check(`${tag} search "yp-0": five rows and View all results goes to /search?q=yp-0`, ypRows === 5 && viewAll === "/search?q=yp-0", `${ypRows} rows, ${viewAll}`);
    await page.keyboard.press("Escape");
    await panel.waitFor({ state: "detached" });
    check(`${tag} search: Escape closes it, focus back on the search button`, await focused(page, searchBtn));
    await searchBtn.click();
    await panel.waitFor();
    await panel.getByRole("searchbox").fill("peacock");
    await panel.getByRole("link", { name: "View all results" }).click();
    await page.waitForURL("**/search?q=peacock");
    const found = await page.locator("main article").count();
    check(`${tag} search: View all results opens the search page with results`, found >= 3, `${found}`);

    // Home: tabbed row and look of the week.
    await page.goto(`${SITE}/`, { waitUntil: "networkidle" });
    const semiTab = page.getByRole("tab", { name: "Semi Paithani" });
    await semiTab.click();
    const viewAllTab = await page.getByRole("tabpanel", { name: "Semi Paithani" }).locator("..").getByRole("link", { name: "View all" }).getAttribute("href");
    check(`${tag} tabs: Semi tab selected, View all follows it`, (await semiTab.getAttribute("aria-selected")) === "true" && viewAllTab === "/collection?type=Semi", viewAllTab);
    const spot = page.getByRole("button", { name: /^See Wine Pure Paithani/ });
    await spot.scrollIntoViewIfNeeded();
    await spot.click();
    const look = page.getByRole("dialog", { name: "Look of the week" });
    await look.waitFor();
    const lookLink = await look.getByRole("link", { name: "View saree" }).getAttribute("href");
    await page.waitForTimeout(400);
    await drag(page, "[data-drag-handle]", [line(195, 10, 195, 800)].map((p) => p.map(([x, y]) => [x, y + (844 - 300)])));
    await look.waitFor({ state: "detached" });
    check(`${tag} look of the week: hotspot opens a bottom sheet with the saree, a drag down closes it`, lookLink === "/s/yp-007" && (await focused(page, spot)), lookLink);
    const marquee = await page.locator(".marquee-track").evaluate((el) => getComputedStyle(el).animationName);
    check(`${tag} marquee ${reduced ? "stands still" : "moves"}`, reduced ? marquee === "none" : marquee === "marquee", marquee);

    // Sort sheet: drag down to close.
    await page.goto(`${SITE}/collection`, { waitUntil: "networkidle" });
    const sortBtn = page.getByRole("button", { name: /^Sort by/ });
    await sortBtn.click();
    const sheet = page.getByRole("dialog", { name: "Sort by" });
    await sheet.waitFor();
    await page.waitForTimeout(400);
    const handle = await page.locator("[data-drag-handle]").boundingBox();
    await drag(page, "[data-drag-handle]", [line(195, handle.y + 10, 195, handle.y + 300)]);
    await sheet.waitFor({ state: "detached" });
    check(`${tag} sort sheet: drag down closes it, focus back on Sort by`, await focused(page, sortBtn));
    // Filter drawer: swipe right closes it.
    const filterBtn = page.getByRole("button", { name: /^Filter/ });
    await filterBtn.click();
    await page.getByRole("dialog", { name: "Filters" }).waitFor();
    await page.waitForTimeout(400);
    await drag(page, ".sheet-panel", [line(150, 300, 390, 305)]);
    await page.getByRole("dialog", { name: "Filters" }).waitFor({ state: "detached" });
    check(`${tag} filter drawer: swipe right closes it`, await focused(page, filterBtn));

    // Zoom viewer: arrows, pinch, swipe down, Escape.
    await page.goto(`${SITE}/s/yp-014`, { waitUntil: "networkidle" });
    const zoomBtn = page.getByRole("button", { name: "Zoom in on the photo" });
    await zoomBtn.click();
    const viewer = page.getByRole("dialog", { name: /Photos of Rani pink/ });
    await viewer.waitFor();
    await page.waitForTimeout(300);
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(500);
    const counter = await viewer.locator("p").first().innerText();
    check(`${tag} zoom viewer: opens full screen, arrow key moves to photo 2`, counter.replace(/\s/g, "") === "2/5", counter);
    await drag(page, '[role="dialog"] .snap-center:nth-child(2)', [line(170, 420, 120, 370), line(220, 420, 290, 490)]);
    const scaled = await page.evaluate(() => document.querySelector('[role="dialog"] .snap-center:nth-child(2) > div').style.transform);
    check(`${tag} zoom viewer: pinch zooms in`, /scale\((?!1\))/.test(scaled), scaled);
    await page.keyboard.press("Escape");
    await viewer.waitFor({ state: "detached" });
    check(`${tag} zoom viewer: Escape closes it, focus back on the zoom button`, await focused(page, zoomBtn));
    await zoomBtn.click();
    await viewer.waitFor();
    await page.waitForTimeout(300);
    await drag(page, '[role="dialog"] .snap-center:nth-child(1)', [line(195, 300, 195, 520)]);
    await viewer.waitFor({ state: "detached" });
    check(`${tag} zoom viewer: swipe down closes it`, true);

    // Header shrink and the bottom bar under reduced motion.
    await page.evaluate(() => window.scrollTo(0, 1800));
    await page.waitForTimeout(500);
    const headerH = await page.locator(".site-header-bar").evaluate((el) => el.getBoundingClientRect().height);
    check(`${tag} header ${reduced ? "keeps 72 px" : "settles to 60 px"} after scrolling`, Math.round(headerH) === (reduced ? 72 : 60), `${headerH}`);
    await ctx.close();
  }

  // The bridal ad link keeps its ref through to the message.
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const wa = [];
    await ctx.route("https://wa.me/**", (r) => {
      wa.push(r.request().url());
      r.fulfill({ status: 200, body: "ok" });
    });
    const page = await ctx.newPage();
    await page.goto(`${SITE}/edit/bridal?ref=wedding-ad`, { waitUntil: "networkidle" });
    await page.getByRole("link", { name: "Haldi yellow bridal Pure Paithani" }).click();
    await page.waitForURL("**/s/yp-022");
    await page.getByRole("link", { name: "Ask on WhatsApp" }).click();
    await page.waitForURL("https://wa.me/**");
    const text = decodeURIComponent(new URL(wa.at(-1)).searchParams.get("text"));
    check("/edit/bridal?ref=wedding-ad: the message ends with Ref: wedding-ad", text.endsWith("Ref: wedding-ad"), text);
    await ctx.close();
  }
} finally {
  await browser.close();
  server.stop();
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);
