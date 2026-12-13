// End-to-end checks from BUILD-SPEC part 10 (checks 3, 4, 5, 7, 9, 10, 11), run against the built site.
// Usage: node scripts/e2e.mjs [--prices-off] [--demo-off]
// WhatsApp links are intercepted, so nothing is sent anywhere.
import { chromium } from "playwright-core";
import { CHROME, startServer } from "./serve.mjs";

const pricesOff = process.argv.includes("--prices-off");
const demoOff = process.argv.includes("--demo-off");
const results = [];
function check(name, ok, detail = "") {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail && !ok ? `\n      ${detail}` : ""}`);
}

const server = await startServer();
const SITE = server.url;
const browser = await chromium.launch({ executablePath: CHROME });

async function phone(width) {
  const ctx = await browser.newContext({ viewport: { width, height: 800 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const wa = [];
  await ctx.route("https://wa.me/**", (route) => {
    wa.push(route.request().url());
    route.fulfill({ status: 200, contentType: "text/html", body: "<p>WhatsApp would open here</p>" });
  });
  return { ctx, page, wa };
}
const message = (url) => decodeURIComponent(new URL(url).searchParams.get("text") ?? "");
const lines = (url) => message(url).split("\n");
const price = (p) => (pricesOff ? "" : `, ${p}`);

const ALL_PAGES = ["/", "/watch", "/collection", "/s/yp-014", "/s/yp-027", "/shortlist", "/story", "/visit", "/edit/bridal", "/edit/festive", "/search?q=peacock"];

try {
  for (const width of [360, 390]) {
    const { ctx, page, wa } = await phone(width);
    const tag = `[${width}px]`;

    // Check 5 setup: land from an ad with a ref, then move to other pages.
    await page.goto(`${SITE}/edit/bridal?ref=wedding-ad`, { waitUntil: "networkidle" });
    // The menu drawer: opens from the menu button, Escape closes it and focus goes back.
    const menuBtn = page.getByRole("button", { name: "Open menu" });
    await menuBtn.click();
    const menu = page.getByRole("dialog", { name: "Menu" });
    await menu.waitFor();
    await menu.getByRole("button", { name: "Shop by colour", exact: true }).click();
    await menu.getByRole("link", { name: "Wine", exact: true }).waitFor();
    await menu.getByRole("button", { name: "Back to menu from Shop by colour" }).click();
    await page.keyboard.press("Escape");
    await menu.waitFor({ state: "detached" });
    check(`${tag} menu drawer: sub-panel opens, Escape closes, focus returns to the menu button`, await menuBtn.evaluate((el) => el === document.activeElement));
    await menuBtn.click();
    await page.getByRole("dialog", { name: "Menu" }).getByRole("link", { name: "Collection", exact: true }).click();
    await page.waitForURL("**/collection");

    // Check 3: browse and filter, in the filter drawer.
    const filterBtn = page.getByRole("button", { name: /^Filter/ });
    await filterBtn.click();
    const drawer = page.getByRole("dialog", { name: "Filters" });
    await drawer.waitFor();
    await drawer.getByRole("checkbox", { name: /^Pure Paithani/ }).click({ force: true });
    await page.waitForURL(/type=Pure/);
    const pureCount = await page.locator("main article").count();
    check(`${tag} filter Pure shows 6 sarees and sets the URL`, pureCount === 6 && page.url().includes("type=Pure"), `count ${pureCount}, url ${page.url()}`);
    await drawer.getByRole("button", { name: /^Price band/ }).click();
    const bands = await drawer.getByRole("checkbox").evaluateAll((els) => els.map((e) => e.closest("label").innerText));
    check(`${tag} empty price band (above ₹30k) is hidden`, !bands.some((b) => b.includes("Above")), bands.join(" | "));
    await drawer.getByRole("checkbox", { name: /₹10k to 20k/ }).click({ force: true });
    await page.waitForURL(/price=10-20/);
    const live = await drawer.getByRole("button", { name: /^View / }).innerText();
    check(`${tag} filter drawer shows the live count`, /VIEW 3 SAREES/i.test(live), live);
    await drawer.getByRole("button", { name: /^View / }).click();
    await drawer.waitFor({ state: "detached" });
    const filtered = await page.locator("main article h2").allInnerTexts();
    check(`${tag} Pure + ₹10k–20k gives YP-014, YP-063, YP-071, drawer closes`, filtered.length === 3 && (await filterBtn.innerText()).includes("(2)"), filtered.join(" | "));
    check(`${tag} focus returns to the Filter button`, await filterBtn.evaluate((el) => el === document.activeElement));
    await page.getByRole("button", { name: "Remove filter: ₹10k to 20k" }).click();
    await page.waitForURL((u) => !u.search.includes("price"));
    check(`${tag} a chip removes one filter`, (await page.locator("main article").count()) === 6);
    await page.getByRole("button", { name: "Clear all" }).click();
    await page.waitForURL((u) => !u.search);
    check(`${tag} clear filters`, (await page.locator("main article").count()) === 10);

    // Sort sheet: choosing an option applies it and closes the sheet.
    await page.getByRole("button", { name: /^Sort by/ }).click();
    const sortSheet = page.getByRole("dialog", { name: "Sort by" });
    await sortSheet.getByRole("radio", { name: "Price low to high" }).click();
    await page.waitForURL(/sort=price-asc/);
    await sortSheet.waitFor({ state: "detached" });
    const cheapest = await page.locator("main article").first().innerText();
    check(`${tag} sort sheet: price low to high puts YP-045 first`, cheapest.includes("YP-045"), cheapest);
    await page.getByRole("button", { name: /^Sort by/ }).click();
    await page.getByRole("dialog", { name: "Sort by" }).getByRole("radio", { name: "Featured" }).click();
    await page.waitForURL((u) => !u.search);
    const last = await page.locator("main article:visible").last().innerText();
    check(`${tag} Sold saree sorts last`, last.includes("YP-027"), last);

    // Hearts on two cards, then open a saree and add from the bottom bar.
    await page.getByRole("button", { name: "Add Peacock green Semi Paithani to shortlist" }).click();
    await page.getByRole("button", { name: "Add Sky blue Pure Paithani with swan pallu to shortlist" }).click();
    const soldHeart = await page.getByRole("button", { name: /Black Semi Paithani/ }).count();
    check(`${tag} Sold card has no shortlist button`, soldHeart === 0);
    await page.getByRole("link", { name: "Rani pink Pure Paithani" }).click();
    await page.waitForURL("**/s/yp-014");
    const barHidden = await page.locator(".action-bar").getAttribute("data-state");
    await page.getByRole("button", { name: "Add to shortlist", exact: true }).click();
    await page.getByRole("button", { name: /Remove Rani pink Pure Paithani from shortlist/ }).first().waitFor();
    // Scroll past the main buttons: the bottom bar slides up.
    await page.evaluate(() => window.scrollTo(0, 1600));
    await page.waitForFunction(() => document.querySelector(".action-bar")?.dataset.state === "shown");
    const bar = page.getByRole("region", { name: "Quick actions" });
    const box = await bar.boundingBox();
    check(`${tag} bottom bar is hidden at first and slides up once the buttons scroll away`, barHidden === "hidden" && !!box && box.y + box.height >= 800 - 2, JSON.stringify(box));
    await page.waitForTimeout(300);

    // Check 4a: single saree message, sent from the bottom bar.
    await bar.getByRole("link", { name: "Ask on WhatsApp" }).click();
    await page.waitForURL("https://wa.me/**");
    const single = wa.at(-1);
    check(`${tag} single saree message`, JSON.stringify(lines(single)) === JSON.stringify([
      "Namaskar! I'd like details on this saree:",
      `YP-014 Rani pink Pure Paithani, peacock pallu${price("₹18,500")}`,
      `${SITE}/s/yp-014`,
      "Ref: wedding-ad",
    ]), message(single));
    check(`${tag} link format wa.me/<digits>?text=… with %20 and %0A`, /^https:\/\/wa\.me\/91XXXXXXXXXX\?text=/.test(single) && single.includes("%20") && single.includes("%0A") && !single.includes(" "), single.slice(0, 120));
    await page.goBack();
    await page.waitForURL("**/s/yp-014");

    // Shortlist badge on the header heart.
    await page.goto(`${SITE}/shortlist`);
    const badge = page.locator("header").getByRole("link", { name: /^Shortlist/ });
    const badgeName = await badge.getAttribute("aria-label");
    check(`${tag} header shortlist badge shows 3`, badgeName === "Shortlist, 3 sarees" && (await badge.innerText()).includes("3"), badgeName);

    // Check 3: fill optional fields and send.
    await page.getByLabel("Your name").fill("Priya");
    await page.getByLabel("City").fill("Pune");
    await page.getByLabel("Event and date").fill("wedding on 12 Feb");
    await page.getByRole("link", { name: "Send on WhatsApp" }).click();
    await page.waitForURL("https://wa.me/**");
    const list = wa.at(-1);
    const expected = [
      "Namaskar! I'd like details on these sarees:",
      `1. YP-031 Peacock green Semi Paithani${price("₹7,200")}`,
      `   ${SITE}/s/yp-031`,
      `2. YP-063 Sky blue Pure Paithani with swan pallu${price("₹14,800")}`,
      `   ${SITE}/s/yp-063`,
      `3. YP-014 Rani pink Pure Paithani, peacock pallu${price("₹18,500")}`,
      `   ${SITE}/s/yp-014`,
      "Name: Priya  City: Pune  Event: wedding on 12 Feb",
      "Ref: wedding-ad",
    ];
    const got = lines(list);
    const diff = expected.map((l, i) => (l === got[i] ? null : `line ${i + 1}: expected "${l}" got "${got[i]}"`)).filter(Boolean);
    check(`${tag} shortlist message matches part 5 line by line, ends with Ref: wedding-ad`, !diff.length && got.length === expected.length, diff.join("; ") || message(list));
    await page.goBack();

    // Empty optional fields are left out entirely.
    await page.getByLabel("Your name").fill("");
    await page.getByLabel("City").fill("");
    await page.getByLabel("Event and date").fill("");
    await page.getByRole("link", { name: "Send on WhatsApp" }).click();
    await page.waitForURL("https://wa.me/**");
    check(`${tag} no details line when all three fields are empty`, !/Name:|City:|Event:/.test(message(wa.at(-1))), message(wa.at(-1)));
    await page.goBack();

    // Remove one, then all: empty state.
    await page.getByRole("button", { name: "Remove Peacock green Semi Paithani" }).click();
    check(`${tag} remove from shortlist`, (await page.locator("main li h2").count()) === 2);
    await page.getByRole("button", { name: "Undo" }).click();
    const back = await page.locator("main li h2").allInnerTexts();
    check(`${tag} Undo puts it back in the same place`, back.length === 3 && back[0].includes("Peacock green"), back.join(" | "));
    await page.getByRole("button", { name: "Remove Peacock green Semi Paithani" }).click();
    await page.getByRole("button", { name: /^Remove / }).first().click();
    await page.getByRole("button", { name: /^Remove / }).first().click();
    const empty = await page.getByText("Your shortlist is empty").count();
    check(`${tag} empty shortlist shows one calm line and a link`, empty === 1 && (await page.getByRole("link", { name: "Browse the collection" }).count()) === 1);

    // Check 4b: Sold saree.
    await page.goto(`${SITE}/s/yp-027`);
    const addDisabled = await page.getByRole("button", { name: "Add to shortlist", exact: true }).isDisabled();
    check(`${tag} Sold: Add to shortlist disabled`, addDisabled);
    await page.getByRole("link", { name: "Ask for a similar saree" }).click();
    await page.waitForURL("https://wa.me/**");
    check(`${tag} Sold: similar saree message`, JSON.stringify(lines(wa.at(-1))) === JSON.stringify([
      "Namaskar! I liked this saree. Do you have something similar?",
      `YP-027 Black Semi Paithani with Popat-Maina pallu${price("₹6,500")}`,
      `${SITE}/s/yp-027`,
      "Ref: wedding-ad",
    ]), message(wa.at(-1)));

    // Reserved: label shows and both buttons work.
    await page.goto(`${SITE}/s/yp-052`);
    const reserved = await page.getByText("Reserved", { exact: true }).count();
    const reservedAdd = await page.getByRole("button", { name: "Add to shortlist", exact: true }).isEnabled();
    check(`${tag} Reserved: label shows, shortlist still works`, reserved > 0 && reservedAdd);

    // Check 4c: video call.
    await page.goto(`${SITE}/visit`);
    await page.getByRole("link", { name: "Book a video call" }).click();
    await page.waitForURL("https://wa.me/**");
    check(`${tag} video call message`, message(wa.at(-1)) === "Namaskar! I'd like a video call to see sarees.\nRef: wedding-ad", message(wa.at(-1)));

    // No horizontal overflow on any page.
    for (const p of ALL_PAGES) {
      await page.goto(SITE + p);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (over > 0) check(`${tag} no sideways scroll on ${p}`, false, `${over}px`);
    }
    check(`${tag} no sideways scroll on any page`, !results.some((r) => r.name.startsWith(`${tag} no sideways scroll on /`)));
    await ctx.close();
  }

  // A fresh visit with no ref: no Ref line. utm_campaign is used when there is no ref.
  {
    const { ctx, page, wa } = await phone(390);
    await page.goto(`${SITE}/visit`);
    await page.getByRole("link", { name: "Book a video call" }).click();
    await page.waitForURL("https://wa.me/**");
    check("no ref in the URL: no Ref line", message(wa.at(-1)) === "Namaskar! I'd like a video call to see sarees.", message(wa.at(-1)));
    await page.goto(`${SITE}/?utm_campaign=diwali-reel`, { waitUntil: "networkidle" });
    await page.goto(`${SITE}/visit`);
    await page.getByRole("link", { name: "Book a video call" }).click();
    await page.waitForURL("https://wa.me/**");
    check("utm_campaign used when there is no ref", message(wa.at(-1)).endsWith("Ref: diwali-reel"), message(wa.at(-1)));
    await page.goto(`${SITE}/?ref=bad%20ref<script>`, { waitUntil: "networkidle" });
    await page.goto(`${SITE}/visit`);
    await page.getByRole("link", { name: "Book a video call" }).click();
    await page.waitForURL("https://wa.me/**");
    check("an unsafe ref is ignored (keeps the last good one)", message(wa.at(-1)).endsWith("Ref: diwali-reel"), message(wa.at(-1)));
    await ctx.close();
  }

  // Desktop: WhatsApp opens in a new tab.
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await ctx.route("https://wa.me/**", (r) => r.fulfill({ status: 200, body: "ok" }));
    const page = await ctx.newPage();
    await page.goto(`${SITE}/s/yp-014`, { waitUntil: "networkidle" });
    const target = await page.getByRole("link", { name: "Ask on WhatsApp" }).getAttribute("target");
    const [popup] = await Promise.all([ctx.waitForEvent("page"), page.getByRole("link", { name: "Ask on WhatsApp" }).click()]);
    check("desktop: WhatsApp opens in a new tab", target === "_blank" && popup.url().startsWith("https://wa.me/"), `${target} ${popup.url().slice(0, 60)}`);
    const header = await page.getByRole("navigation", { name: "Main" }).isVisible();
    const menuHidden = !(await page.getByRole("button", { name: "Open menu" }).isVisible());
    check("desktop: serif nav in the header, no menu button", header && menuHidden);
    await ctx.close();
  }

  // Check 7: no photo file, or a photo that fails to load, shows the placeholder, never a broken image.
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 800 } });
    const page = await ctx.newPage();
    // A saree whose photos aren't in public/images yet (once all 50 are there, this part is skipped).
    const fs = await import("node:fs");
    const sample = JSON.parse(fs.readFileSync(new URL("../data/sarees.sample.json", import.meta.url), "utf8"));
    const bare = sample.find((s) => !s.photos.some((p) => fs.existsSync(new URL(`../public${p}`, import.meta.url))));
    if (bare) {
      await page.goto(`${SITE}/s/${bare.slug}`);
      const placeholders = await page.locator('main [role="img"][aria-label="Photo to come"]').count();
      const broken = await page.evaluate(() => [...document.images].filter((i) => i.complete && i.naturalWidth === 0).length);
      check(`photo files not there yet (${bare.code}): placeholder shows, no broken image`, placeholders >= 1 && broken === 0, `placeholders ${placeholders}, broken ${broken}`);
    } else console.log("SKIP  every saree has photos, so there is no missing-file page to check");
    // Same page with every image request failing, as if a listed file vanished after the build.
    await ctx.route("**/_next/image**", (r) => r.fulfill({ status: 404, body: "" }));
    await ctx.route("**/images/**", (r) => r.fulfill({ status: 404, body: "" }));
    for (const p of ["/", "/story", "/collection"]) {
      await page.goto(SITE + p, { waitUntil: "networkidle" });
      for (let y = 0; y < 9000; y += 500) await page.mouse.wheel(0, 500);
      await page.waitForTimeout(400);
      const bad = await page.evaluate(() => [...document.images].filter((i) => i.complete && i.naturalWidth === 0).length);
      check(`failed image loads on ${p}: placeholder, no broken image`, bad === 0, `${bad} broken`);
    }
    await ctx.close();
  }

  // Bride photos: no caption claiming they are customer photos, and no "sample" label.
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 800 } });
    const page = await ctx.newPage();
    await page.goto(`${SITE}/`);
    const brides = page.locator("section", { has: page.getByRole("heading", { name: "Worn on the day" }) });
    const shown = await brides.locator("figure").count();
    const text = await brides.innerText();
    check("bride photos show with no customer or sample caption", shown >= 2 && !/customer|sample/i.test(text), `${shown} photos, "${text.replace(/\s+/g, " ").slice(0, 120)}"`);
    await ctx.close();
  }

  // Check 6 and 8: prices on every page, and no "sample" or "demo" wording anywhere a visitor reads.
  {
    const { ctx, page } = await phone(390);
    let pricesShown = 0;
    let stripMissing = [];
    for (const p of ALL_PAGES) {
      await page.goto(SITE + p);
      const text = await page.locator("body").innerText();
      if (/₹\s?\d/.test(text)) pricesShown++;
      if (/\bsamples?\b|\bdemo\b/i.test(text)) stripMissing.push(`${p}: "${text.match(/[^\n]*\b(samples?|demo)\b[^\n]*/i)[0].slice(0, 80)}"`);
    }
    if (pricesOff) check("showPrices false: no price anywhere", pricesShown === 0, `${pricesShown} pages show a price`);
    else check("prices show while showPrices is true", pricesShown > 0);
    check("no sample or demo wording on any page", stripMissing.length === 0, stripMissing.join(", "));
    if (pricesOff) {
      await page.goto(`${SITE}/s/yp-014`);
      const onRequest = await page.getByText("Price on request").count();
      check('showPrices false: "Price on request" shows', onRequest > 0);
    }
    await ctx.close();
  }

  if (!pricesOff && !demoOff) {
    // Check 9: keyboard and labels.
    const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await page.goto(`${SITE}/collection`);
    const headerIcons = await Promise.all([
      page.locator("header").getByRole("button", { name: "Open menu" }).count(),
      page.locator("header").getByRole("button", { name: "Search sarees" }).count(),
      page.locator("header").getByRole("link", { name: /^Shortlist/ }).count(),
    ]);
    check("header: menu, search and shortlist icons are labelled", headerIcons.every((n) => n === 1), headerIcons.join(","));
    // The Filter and Sort bar streams in just after load: wait for it before counting.
    await page.locator('button[aria-haspopup][aria-expanded="false"]').nth(3).waitFor({ timeout: 5000 }).catch(() => {});
    const panelButtons = await page.locator('button[aria-haspopup][aria-expanded="false"]').count();
    check("menu, search, filter and sort buttons say they open a panel (aria-expanded)", panelButtons >= 4, `${panelButtons}`);
    const hearts = await page.locator('button[aria-pressed][aria-label^="Add "]').count();
    check("heart buttons: labelled and expose pressed state", hearts === 9, `${hearts}`);
    // Keyboard: Tab to the first heart, press Enter, see it saved.
    const firstHeart = page.locator('button[aria-label^="Add "]').first();
    let reached = false;
    for (let i = 0; i < 40 && !reached; i++) {
      await page.keyboard.press("Tab");
      reached = await firstHeart.evaluate((el) => el === document.activeElement);
    }
    await page.keyboard.press("Enter");
    const pressed = await page.locator('main article button[aria-pressed="true"]:visible').count();
    const ring = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
    check("keyboard: heart reachable with Tab, Enter saves it, focus ring visible", reached && pressed === 1 && ring !== "none", `reached ${reached}, pressed ${pressed}, outline ${ring}`);
    await page.goto(`${SITE}/s/yp-022`);
    const gallery = await page.getByRole("region", { name: /Photos of/ }).count();
    const barButtons = await page.getByRole("button", { name: "Add to shortlist" }).count();
    check("gallery region and bottom bar buttons are labelled", gallery === 1 && barButtons === 1);
    const unlabelled = await page.evaluate(() =>
      [...document.querySelectorAll("a,button,input")].filter((el) => !(el.getAttribute("aria-label") || el.textContent.trim() || el.labels?.length || el.getAttribute("aria-hidden") === "true")).map((el) => el.outerHTML.slice(0, 80)),
    );
    check("every link, button and field has a name", unlabelled.length === 0, unlabelled.join("\n"));
    const noAlt = await page.evaluate(() => [...document.images].filter((i) => !i.hasAttribute("alt")).length);
    check("every image has alt text", noAlt === 0);
    const small = await page.evaluate(() =>
      [...document.querySelectorAll("main a, main button, nav a, nav button, input")]
        // A card's name link stretches over the whole card, so the card is the tap target.
        .filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height < 44 && !el.closest("p, dd, .saree-card") && !el.matches(".sr-only"); })
        .map((el) => `${el.tagName} "${(el.getAttribute("aria-label") || el.textContent).trim().slice(0, 30)}" ${Math.round(el.getBoundingClientRect().height)}px`),
    );
    check("touch targets at least 44 px", small.length === 0, small.join("; "));
    await ctx.close();

    // Check 10: reduced motion.
    const rm = await browser.newContext({ viewport: { width: 390, height: 800 }, reducedMotion: "reduce" });
    const rp = await rm.newPage();
    await rp.goto(`${SITE}/`);
    const dur = await rp.evaluate(() => getComputedStyle(document.querySelector(".btn")).transitionDuration);
    check("prefers-reduced-motion turns transitions off", parseFloat(dur) <= 0.0001, dur);
    const still = await rp.evaluate(() => ({
      marquee: getComputedStyle(document.querySelector(".marquee-track")).animationName,
      pulse: getComputedStyle(document.querySelector(".hotspot-ring")).animationName,
      hidden: document.querySelectorAll("[data-reveal='out']").length,
    }));
    check("reduced motion: marquee and hotspot still, nothing held back for a reveal", still.marquee === "none" && still.pulse === "none" && still.hidden === 0, JSON.stringify(still));
    await rp.getByRole("button", { name: "Open menu" }).click();
    const slide = await rp.locator(".sheet-panel").evaluate((el) => getComputedStyle(el).transitionDuration);
    check("reduced motion: the menu drawer appears without a slide", slide.split(",").every((d) => parseFloat(d) <= 0.0001), slide);
    await rm.close();

    // Check 11: no pop-ups, timers, viewer counters or discount badges.
    const c11 = await browser.newContext({ viewport: { width: 390, height: 800 } });
    const p11 = await c11.newPage();
    const found = [];
    for (const p of ALL_PAGES) {
      await p11.goto(SITE + p);
      await p11.waitForTimeout(1200);
      const dialogs = await p11.locator('dialog, [role="dialog"], [role="alertdialog"], [aria-modal="true"]').count();
      const text = await p11.locator("body").innerText();
      if (dialogs) found.push(`${p}: dialog`);
      const banned = /%\s*off|\d+\s*%|\boffers?\b|discount|\bsale\b|\bhurry\b|\bonly \d+ left\b|viewing|ends in|\d+:\d{2}:\d{2}|rating|★|\d(\.\d)?\s*stars?\b|happy customers|\d[\d,+]*\s*(customers|brides served)/i;
      if (banned.test(text)) found.push(`${p}: ${text.match(banned)[0]}`);
      const struck = await p11.evaluate(() => [...document.querySelectorAll("s, del, strike")].length + [...document.querySelectorAll("body *")].filter((el) => getComputedStyle(el).textDecorationLine.includes("line-through")).length);
      if (struck) found.push(`${p}: ${struck} struck-through element(s)`);
      const fixed = await p11.evaluate(() => [...document.querySelectorAll("body *")].filter((el) => getComputedStyle(el).position === "fixed" && el.getBoundingClientRect().height > 0).map((el) => el.getAttribute("aria-label") || el.className.slice(0, 40)));
      const unexpected = fixed.filter((f) => !/Quick actions/.test(f));
      if (unexpected.length) found.push(`${p}: fixed ${unexpected.join(",")}`);
    }
    check("no pop-ups, offers, timers, struck prices, percentage badges, ratings or customer counts", found.length === 0, found.join("; "));
    await c11.close();
  }
} finally {
  await browser.close();
  server.stop();
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);
