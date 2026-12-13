# Build plan: Paithani catalog demo site

Sanket asked for this build. Build the site in this folder (yeola-paithani-site), following the full spec further down. The spec was written and checked earlier in planning; it says "Cursor" in places, but you, Claude Code, are the builder now.

Notes that change the spec:
1. Part 0 installs are already done in this folder (impeccable, ui-ux-pro-max and its add-ons, web-design-guidelines, vercel-react-best-practices). Skip the install steps and use the skills as part 0 says. The Frontend Design plugin is not installed, because /plugin is something only Sanket can type; carry on without it.
2. Before writing code, look at a handful of leading live sites for ideas: premium saree and handloom brands and other well-designed luxury fashion catalogs you find by search. Study layout, photo galleries, product pages, filters, trust signals and mobile UX. Take ideas only: never copy their text, images, logos or code. Write the ideas you adopt, with the site each came from, in docs/RESEARCH.md. The brand tokens and rules in the spec win over anything you see.
3. Photos: the full-size sample photos are in Sanket's Canva account and not on this Mac. Use the placeholder the spec describes for every photo.
4. Installing what the build needs (create-next-app, Tailwind, a test runner) is fine. No global installs and no sudo.
5. Do not deploy to Vercel (part 10, check 12) or publish anything. Stop there and report; Sanket will decide.
6. When done, open your report with the result: what was built, how to run it locally, the results of the part 10 checks you could run, and anything that failed or was skipped.

The spec:

You are building a demo website for a Paithani saree shop in Yeola, Maharashtra. It is the first template of a product we will sell to saree shop owners. It is a catalog, not an online shop: there is no cart, no checkout and no payment gateway. Shoppers browse sarees, shortlist the ones they like, and one button sends the list to the shop owner's WhatsApp with the message already typed. Owners will send paid ad traffic (Meta ads) to this site, so most visitors arrive on a phone.

The two things that matter most are trust and a premium feel. Buyers spend about ₹5,000 to ₹30,000, often for a wedding or another one-time event. The site must feel calm, honest and expensive: large photos, lots of space, very little decoration. Never use pop-ups, countdown timers, "people viewing" counters or percent-off badges.

This is a demo. All sarees, codes, prices, names and shop details below are SAMPLE data, and the site must say so. The site is in English only. It will be hosted on Vercel at its default `.vercel.app` address, with no custom domain.

Work in this order: install and set up the design skills (part 0), then build parts 1 to 9, then run the checks in part 10. Plan before you write code. After each page, run the review passes in part 0 before moving on.

## 0. Design skills: install first, then use on every page

Install these Claude Code skills before writing any code. Use only the install commands below, which were checked against each project's own page on 13 Dec 2026. If a command fails, open the linked page and follow its current instructions instead of guessing.

**Impeccable** (main design-quality skill): https://github.com/pbakaus/impeccable

- Install as a plugin: run `/plugin marketplace add pbakaus/impeccable`, then open `/plugin` and install Impeccable.
- Or run `npx impeccable install` in the project folder. Its page says this installer also sets up its design hook.
- Type `/impeccable` on its own to see its commands.
- How we use it:
  - Before code: `shape` to plan the UX, `init` to write PRODUCT.md, `document` to write DESIGN.md from the brand tokens in part 2.
  - On each page: `critique` and `audit`, then `typeset`, `layout` and `adapt` (phone and desktop sizes) where they find problems, `clarify` for copy, `onboard` for empty states (for example an empty shortlist).
  - At the end: `harden`, `optimize` and `polish`.
  - Use `quieter` or `distill` if a page starts to feel busy.
  - Do not use `overdrive`, `bolder` or `delight`. This brand is quiet.

**UI UX Pro Max** (reference only): https://github.com/nextlevelbuilder/ui-ux-pro-max-skill

- Install as a plugin: `/plugin marketplace add nextlevelbuilder/ui-ux-pro-max-skill`, then `/plugin install ui-ux-pro-max@ui-ux-pro-max-skill`.
- Its search script needs Python 3. Check with `python3 --version`. If Python is missing, stop and tell me. Do not install it yourself.
- Use it only to look up layout and accessibility patterns, for example: `python3 .claude/skills/ui-ux-pro-max/scripts/search.py "luxury textile catalog" --design-system -p "Paithani demo"`.
- If it suggests colours, fonts or a style that differ from part 2, ignore that suggestion. The brand tokens in part 2 always win.

**Frontend Design** (Anthropic's official skill)

- Install: `/plugin install frontend-design@claude-plugins-official`.
- It works on its own when you build UI. Keep its aesthetic direction inside the brand in part 2.

**Vercel Web Design Guidelines and React Best Practices** (review passes): https://github.com/vercel-labs/agent-skills

- Install: `npx skills add vercel-labs/agent-skills`. We use two of the skills it adds: `web-design-guidelines` and `react-best-practices`.
- After each page is built, run `web-design-guidelines` on it (accessibility, UX, layout on phone and desktop), then `react-best-practices` (Next.js speed). Fix what they find before the next page.

**Motion rules for every skill:** keep motion light so phones stay fast.

- Only short fades and small slides, 150 to 250 ms, on opacity and transform.
- No parallax, no scroll-jacking, no autoplaying sliders, no page-load animations that delay content.
- Respect `prefers-reduced-motion` and turn motion off when it is set.
- No animation libraries unless one is truly needed; CSS transitions first.

## 1. Stack and hosting

- Next.js (App Router) with TypeScript and Tailwind CSS.
- Host on Vercel at the default `.vercel.app` address. No custom domain.
- Catalog source: a Google Sheet published as CSV (see part 9). When the env var `SHEET_CSV_URL` is not set, read the local file `data/sarees.sample.json` instead. The demo ships with the local file.
- Shortlist stored on the shopper's device in `localStorage`. No accounts, no login, no database.
- Env vars (all optional, document them in `.env.example`):
  - `SHEET_CSV_URL`: published CSV link of the owner's Google Sheet.
  - `NEXT_PUBLIC_WHATSAPP_NUMBER`: shop's WhatsApp number in full international format, digits only. Fallback is the placeholder in `content/site.ts`.
  - `NEXT_PUBLIC_SITE_URL`: the site's own address, used in WhatsApp message links. Fall back to `window.location.origin`.
  - `NEXT_PUBLIC_META_PIXEL_ID`: Meta Pixel id. When it is not set, load no pixel.
- Keep dependencies few. No UI kit, no carousel library, no state library.

## 2. Brand tokens

Put these in the Tailwind theme and in CSS variables. Use only these colours.

| Token | Hex | Use |
|---|---|---|
| `ivory` (Motia ivory) | #F7F2EA | page background |
| `ink` | #1C1A17 | text and icons |
| `gold` (Zari gold) | #B08D57 | thin rules, small accents, logo mark; never large fills |
| `green` (Morphankhi green) | #1F4D45 | main buttons and links |
| `wine` | #5E1F2B | second accent for the Bridal edit only |
| `stone` | #E6DED2 | card backgrounds, dividers, photo placeholders |

- Rough mix on any screen: about 80% ivory, 15% ink, 5% gold and green. The sarees carry the colour.
- Fonts (Google Fonts through `next/font`): Cormorant Garamond for headings, Inter for body text and buttons. No other fonts.
- Text: body 16 px minimum on phones, generous line height, short line lengths. Headings large and light, not bold.
- Spacing: lots of white space. One idea per screen section.
- Corners: small or none. Borders: thin gold or stone hairlines. No heavy shadows.
- All photos and placeholders use a 4:5 portrait ratio.
- Check every text and button colour pair for WCAG AA contrast. Gold text on ivory will likely fail for small text, so use gold only for rules and decoration, never for body text.

## 3. Data model and sample data

Type for one saree:

```ts
type Saree = {
  code: string;          // e.g. "YP-014", shown on the site and in WhatsApp messages
  slug: string;          // e.g. "yp-014", used in the URL /s/yp-014
  name: string;          // e.g. "Rani pink Pure Paithani"
  type: "Pure" | "Semi"; // Pure = handwoven silk with zari, Semi = power loom
  colour: string;
  motif: string;         // pallu motif
  border: string;
  price: number;         // rupees, whole number
  status: "Available" | "Reserved" | "Sold";
  photos: string[];      // paths under /images/sarees/, empty means show placeholder
  video?: string;        // drape video path, optional
  occasions: string[];   // e.g. ["Bridal", "Festive"]
  isNew: boolean;
  silkMark: boolean;     // show the Silk Mark line only when true
  description: string;
  fabric: string;
  zari: string;
  length: string;
  blousePiece: string;
  isSample: boolean;     // true for all demo data
};
```

Create `data/sarees.sample.json` with exactly these 10 sample sarees. Every item has `isSample: true`, `silkMark: false`, `fabric: "Silk"`, `length: "6.3 m including blouse piece"` and `blousePiece: "Included, unstitched"`. Write a two-sentence sample description for each in a calm, factual voice with no claims we can't back up.

| Code | Name | Type | Colour | Pallu motif | Border | Price (₹) | Status | Occasions | New | Zari | Photos |
|---|---|---|---|---|---|---|---|---|---|---|---|
| YP-014 | Rani pink Pure Paithani | Pure | Rani pink | Mor (peacock) | Narali | 18,500 | Available | Bridal, Festive | yes | Gold zari | `/images/sarees/yp-014-1.jpg` |
| YP-022 | Haldi yellow bridal Pure Paithani | Pure | Haldi yellow with wine border | Bangadi Mor | Pankhi | 26,000 | Available | Bridal | yes | Gold zari | `/images/sarees/yp-022-1.jpg` |
| YP-031 | Peacock green Semi Paithani | Semi | Peacock green | Mor and Kamal | Narali | 7,200 | Available | Festive | yes | Tested zari | `/images/sarees/yp-031-1.jpg` |
| YP-007 | Wine Pure Paithani with lotus pallu | Pure | Wine | Kamal (lotus) | Pankhi | 22,000 | Available | Bridal | no | Gold zari | none |
| YP-045 | Ivory Semi Paithani with parrot pallu | Semi | Ivory | Muniya (parrot) | Narali | 5,800 | Available | Festive | no | Tested zari | none |
| YP-052 | Purple Pure Paithani with vine pallu | Pure | Purple | Asawalli (flowering vine) | Pankhi | 29,500 | Reserved | Bridal | no | Gold zari | none |
| YP-018 | Orange Semi Paithani with coin motifs | Semi | Orange | Ashrafi (coin) | Narali | 9,500 | Available | Festive | no | Tested zari | none |
| YP-063 | Sky blue Pure Paithani with swan pallu | Pure | Sky blue | Hans (swan) | Narali | 14,800 | Available | Festive | yes | Gold zari | none |
| YP-027 | Black Semi Paithani with Popat-Maina pallu | Semi | Black | Popat-Maina | Pankhi | 6,500 | Sold | Festive | no | Tested zari | none |
| YP-071 | Green Pure Paithani with peacock pallu | Pure | Morphankhi green | Mor (peacock) | Narali | 16,000 | Available | Bridal, Festive | no | Gold zari | none |

Photos:

- The three photos above and the home hero (`/images/hero.jpg`) are AI-generated sample images. I will add the full-size files to `public/images/` myself. Until a file exists, show the placeholder.
- Placeholder: a 4:5 stone-coloured block with a thin gold hairline and small ink text "Sample photo". Never use stock photos or images from other shops or brands.
- Photo file names follow `<code>-1.jpg` to `<code>-5.jpg`, in this order: full drape, pallu close-up, border close-up, reverse side of a motif, fabric fold. Drape video: `<code>.mp4`.

Shop details go in `content/site.ts`, all marked as sample:

- Shop name: "Yeola Paithani House" (sample name).
- WhatsApp number: `91XXXXXXXXXX` (placeholder). Build the links with it as is, so the whole flow can be tested; a real number set in `NEXT_PUBLIC_WHATSAPP_NUMBER` replaces it.
- Address: "Sample address, Yeola, Nashik district, Maharashtra".
- Hours: "Mon to Sat, 10 AM to 8 PM" (sample).
- Map link, Google reviews link and Instagram link: empty placeholders; hide each link while it is empty.
- `showPrices: true`. When it is false, every price on the site shows "Price on request" and prices are left out of WhatsApp messages. This lets an owner hide prices later.
- `isDemo: true`. While it is true, show a thin ink-on-stone strip at the very top of every page: "Demo catalog. Sarees, prices and shop details are samples." It is not a pop-up and has no close button.

## 4. Pages and components

Six pages plus ad landing pages. Mobile first; desktop gets wider grids and more space, never more clutter.

1. **Home (`/`)**
   - One full-width hero photo (`/images/hero.jpg`), the shop name in English, one short line, one button to the collection.
   - Three entry tiles: Bridal, Pure Paithani, Semi Paithani.
   - New Arrivals row (sarees with `isNew`).
   - Short loom story strip linking to Our Story.
   - Customer brides strip: placeholder tiles labelled "Customer photo, shared with permission" and a link to Google reviews (hidden while empty). Do not invent customer names, quotes or reviews.
   - Visit Us block: address, hours, WhatsApp button.
2. **Collection (`/collection`)**
   - Filter chips under the title, exactly four filters: Pure or Semi; Colour; Pallu motif; Price band (₹5k to 10k, ₹10k to 20k, ₹20k to 30k, above ₹30k). Hide a chip option that has no sarees.
   - Filters live in the URL query so a filtered view can be linked from an ad.
   - One-column or two-column toggle. Default to one large photo per row on phones.
   - Each card: photo, code, name, Pure or Semi label, price, status label if Reserved or Sold, heart button to shortlist.
   - Sold sarees sort to the end.
3. **Saree page (`/s/[slug]`)**
   - Full-width swipeable gallery with a row of thumbnails under it; drape video if present.
   - Name, code, price, Pure or Semi label (always visible, near the name).
   - Short description, then a details list: fabric, zari, pallu motif, border, length, blouse piece.
   - Silk Mark line only when `silkMark` is true.
   - Small helper links under the price: "How to tell a handwoven Paithani" (to Our Story) and "Book a video call" (WhatsApp).
   - Folded sections (closed by default): Care, Delivery, How payment works, Exchanges. Use clear sample text marked as sample.
   - A bar fixed to the bottom of the screen with two buttons: "Add to shortlist" and "Ask on WhatsApp".
   - Reserved: show the label; both buttons still work. Sold: show the label, disable "Add to shortlist", and change the WhatsApp button to "Ask for a similar saree".
4. **Shortlist (`/shortlist`)**
   - The chosen sarees with photo, code, name, price, and a remove button.
   - Optional fields: name, city, event date. None are required.
   - One "Send on WhatsApp" button.
   - Empty state: one calm line and a link to the collection.
5. **Our Story (`/story`)**
   - The shop, the owner, the looms, and the "How to tell a handwoven Paithani" guide (Pure vs Semi, look at the reverse side of the motif, zari, weight). Sample text, with placeholders for the owner photo and loom video.
   - Story told in steps with one photo each (placeholders): design, yarn, loom, weave, finish.
6. **Visit and Contact (`/visit`)**
   - Address, map link (hidden while empty), hours, call button, WhatsApp button, "Book a video call" button.
7. **Ad landing pages (`/edit/[slug]`)**
   - Driven by occasion tags, starting with `/edit/bridal` and `/edit/festive`.
   - A short intro and the matching sarees, same cards as the collection.
   - Any `ref` in the URL flows into the WhatsApp message (part 5).

Shared components:

- Bottom tab bar on phones: Home, Collection, Search, Shortlist (with a count badge). On desktop, a simple top header instead.
- Search: one field over code, name, colour and motif, results as cards.
- Header: shop name as a text wordmark with a thin gold rule. No hamburger menus with long lists.
- Footer: address, hours, WhatsApp, Instagram (hidden while empty), and the demo note while `isDemo` is true.

## 5. WhatsApp message builder

Follow WhatsApp's click-to-chat format:

- Link: `https://wa.me/<number>?text=<message>`.
- The number is the full international number, digits only, with no plus sign, leading zeros, brackets or dashes.
- The message must be URL-encoded with `encodeURIComponent`, so spaces become `%20` and line breaks `%0A`.
- The link only types the message; the shopper still presses Send. It carries text only, so each saree line includes the saree's page link for photos.
- Open the link in a new tab on desktop and the same tab on phones.

Build every message from the sarees actually chosen or on screen, never from a fixed string. Write unit tests for the builder.

Shortlist message, matching this layout (with real values):

```
Namaskar! I'd like details on these sarees:
1. YP-014 Rani pink Pure Paithani, peacock pallu, ₹18,500
   <site url>/s/yp-014
2. YP-031 Peacock green Semi Paithani, ₹7,200
   <site url>/s/yp-031
Name: Priya  City: Pune  Event: wedding on 12 Feb
Ref: wedding-ad
```

- Leave out the Name, City and Event parts the shopper left empty, and leave out the whole line if all three are empty.
- Leave out the Ref line if there is no ref.
- Leave out prices when `showPrices` is false.

Single saree ("Ask on WhatsApp"): "Namaskar! I'd like details on this saree:" followed by the same saree line, link and Ref line.

Sold saree: "Namaskar! I liked this saree. Do you have something similar?" followed by the same saree line and link.

Video call: "Namaskar! I'd like a video call to see sarees." plus the Ref line.

Ref tag: read `ref` from the URL, or `utm_campaign` if there is no `ref`. Keep it in `sessionStorage` for the visit so it survives moving between pages. Allow only letters, numbers and dashes, at most 40 characters.

## 6. Copy (English only)

- All visible text lives in one file, `content/en.ts`, so an owner's wording can be changed in one place.
- Calm, short, factual sentences. No hype words such as "best", "cheapest" or "hurry".
- Use the weave's own words in filters and details: Mor (peacock), Bangadi Mor, Muniya (parrot), Popat-Maina, Kamal (lotus), Hans (swan), Ashrafi (coin), Asawalli (flowering vine), Narali; borders Narali and Pankhi; the pallu is also called the padar; Pure and Semi.
- Do not claim GI status, awards, years in business or certifications in the demo.

## 7. Speed and polish

- Target on a mid-range phone over 4G: Lighthouse mobile Performance 90 or higher, Largest Contentful Paint under 2.5 seconds, layout shift under 0.1.
- Use `next/image` with AVIF or WebP, correct `sizes`, and the 4:5 ratio reserved so nothing jumps. Only the home hero and the first saree photo load eagerly; everything else loads as you scroll.
- Pages are static or regenerated (part 9), not built on every request.
- No pop-ups, no autoplaying sliders, no chat widgets, no cookie banner unless the pixel needs one.
- Drape videos: `preload="none"`, muted, plays only when tapped, with a poster image.
- Touch targets at least 44 px. Visible focus styles. Every image has alt text.
- Test at 360 px, 390 px, 768 px, 1280 px and 1440 px wide.

## 8. Tracking

- Meta Pixel, loaded only when `NEXT_PUBLIC_META_PIXEL_ID` is set, after the page is interactive so it doesn't slow the first load.
- On every WhatsApp tap (shortlist, single saree, similar saree, video call), fire the Pixel standard event `Contact` with the saree codes, the button type and the ref, so ads can optimise for enquiries.
- Also record each tap with Vercel Web Analytics as a custom event `whatsapp_tap` with the same details. Check Vercel's docs for whether custom events need a paid plan; if they do, keep the code but note it in the README.
- We can count taps, not messages actually sent. Say so in the README.

## 9. Owner update flow (Google Sheet)

- The owner keeps one Google Sheet with one row per saree and these columns: code, name, type, colour, motif, border, price, status, photos, video, occasions, new, silk_mark, description, fabric, zari, length, blouse_piece.
- `photos` and `occasions` are comma-separated lists. `new` and `silk_mark` are yes or no. `status` is Available, Reserved or Sold.
- The owner publishes the sheet to the web as CSV and the link goes in `SHEET_CSV_URL`.
- The site reads the CSV on the server and regenerates pages every 5 minutes, so owner changes show up within about 5 minutes without a redeploy.
- Validate every row. Skip a bad row, log why, and never let one bad row break the site. If the sheet can't be read, keep the last good version.
- Add `docs/sample-sheet.csv` with the 10 sample sarees in this format, so we can copy it into a Google Sheet.
- Write a short `docs/OWNER-GUIDE.md` in plain English: how to add a saree, change a price, mark one Sold, and add photos.

## 10. Checks before handover

Run all of these and report the results to me, with anything that failed.

1. Run Impeccable's `audit` and `critique` on every page, and `web-design-guidelines` and `react-best-practices` on the whole app. Fix what they find.
2. Run Lighthouse in mobile mode on Home, Collection and one saree page; meet the targets in part 7.
3. On a real phone (or the browser's phone view at 360 px and 390 px): browse, filter, open a saree, add three to the shortlist, fill the optional fields, and tap "Send on WhatsApp". Check the typed message matches part 5 exactly, line by line.
4. Test the single-saree, Sold saree and video call messages the same way.
5. Open `/edit/bridal?ref=wedding-ad`, move to another page, then send a shortlist; the message must end with `Ref: wedding-ad`.
6. Set `showPrices` to false and check that no price shows anywhere, including messages.
7. Remove a photo file and check the placeholder appears with no broken image.
8. Check that the demo strip shows on every page while `isDemo` is true and disappears when it is false.
9. Check keyboard use and screen reader labels on the tab bar, filters, gallery, heart buttons and the bottom bar.
10. Check `prefers-reduced-motion` turns motion off.
11. Confirm there are no pop-ups, timers, viewer counters or discount badges anywhere.
12. Deploy to Vercel at the default address and repeat checks 3 and 5 on the live site.
