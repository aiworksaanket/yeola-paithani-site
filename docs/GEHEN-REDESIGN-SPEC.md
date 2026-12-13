# Redesign spec: a calmer, richer look for the Paithani demo site

For the Claude Code session in `yeola-paithani-site`. Please read all of this before you start.

## What this is and what it isn't

Sanket likes how one premium saree shop's website looks and feels: warm cream pages, deep forest green, a narrow book serif, rounded photo cards, slide-in panels and a calm, boutique layout. He wants our demo rebuilt to follow that kind of structure and feel. It must not look like a copy of that site.

So this spec describes a structure and a style system in our own terms. Rules:

- Rebuild inside the current project. Keep the data model, the WhatsApp message builder, the shortlist, the Google Sheet flow, the Pixel and analytics, demo mode and the motion added today. Adapt the motion to the new layout.
- Keep the shop name **"Yeola Paithani House"** (sample). No other brand name.
- Take nothing from any other shop: no logo, name, wording, photos, illustrations or icon files. Draw icons with our own inline SVG or use Lucide icons at a thin 1.25 to 1.5 stroke.
- Still a catalog, not a store. No cart, no checkout, no quantity stepper, no payment. "Add to cart" becomes "Add to shortlist". The main action is always WhatsApp.
- Leave out all of these: buy-one-get-one offers, countdown timers, struck-out "regular" prices, "Save %" badges, customer counts such as "50K+ customers", star ratings and reviews (never invent any), "As seen in" press logos, and "sold out" urgency banners. Check 11 in BUILD-SPEC.md still applies.
- Do not deploy. Run every check at the end and report, as before.

Where this spec and BUILD-SPEC.md differ, this spec wins on look and layout. BUILD-SPEC.md still wins on data, the WhatsApp messages, the Sheet flow, tracking, demo mode and speed targets.

## 1. Colour tokens

Shifted slightly from the reference: a touch more peacock in the green, a warmer silk cream, and zari gold plus a Paithani wine in place of olive and tan. Replace the tokens in `tailwind.config` (or the CSS variables) and update `DESIGN.md`.

| Token | Hex | Use |
|---|---|---|
| `cream` | `#FCF7EF` | Page background, header, drawers, product page |
| `paper` | `#FFFDF9` | Card and grid background, search panel, sheets |
| `peacock` | `#1F3B37` | Announcement bar, primary buttons, footer, marquee, trust section, active states |
| `peacock-soft` | `#2C4F49` | Hover and pressed state of peacock buttons |
| `ink` | `#22302B` | Body text, icons |
| `heading` | `#1A2A22` | Headings |
| `muted` | `#6A746E` | Secondary text (4.5:1 on cream) |
| `zari` | `#A8834A` | Thin rules, line icons, small dingbats, active thumbnail ring. Graphics only, never body text |
| `zari-text` | `#8A6A35` | Eyebrow text when it needs to be gold (4.7:1 on cream) |
| `sand` | `#D8C7AE` | Secondary pill buttons, chip backgrounds, placeholder blocks |
| `line` | `#E4DDD2` | Hairlines and dividers |
| `wine` | `#6B2232` | Bridal edit section and Bridal labels only |
| `on-dark` | `#FCF7EF` | Text on peacock or wine |
| `on-dark-muted` | `#B9C4BE` | Secondary text on peacock (6.7:1) |
| `scrim` | `rgba(26, 42, 34, 0.45)` | Dim layer behind drawers, sheets and search |

Contrast is checked: ink on cream 12.9:1, cream on peacock 11.3:1, ink on sand 8.3:1, cream on wine 10.4:1. Keep status labels as they are (Reserved, Sold), restyled as small sand pills with ink text.

The demo strip stays, restyled: `sand` background, `ink` text, 12 px, sitting above the announcement bar.

## 2. Type

Google Fonts through `next/font`, with `display: swap` and only the weights listed.

- **Serif: Cormorant Garamond** 500 and 600, plus italic 500. Use it for the wordmark, nav links, headings, saree names, prices, drawer links, sheet titles and accordion titles. It is narrow and high-contrast, which gives the boutique feel, and it is already loaded.
- **Sans: Jost** 400 and 500. Use it for body text, details lists, labels, chips, footer links and all button labels. It replaces Inter.

Scale (phone / desktop):

| Role | Font | Size | Notes |
|---|---|---|---|
| Hero title | Serif 500 | 34 / 56 px | line-height 1.1 |
| Section heading | Serif 500 | 28 / 40 px | centred |
| Eyebrow above a heading | Serif italic 500 | 16 / 18 px | centred, `ink` or `zari-text` |
| Saree name on a card | Serif 500 | 17 / 19 px | centred, 2 lines max |
| Price on a card | Serif 500 | 16 / 17 px | centred, under the name |
| Saree page title | Serif 500 | 28 / 36 px | |
| Saree page price | Serif 500 | 22 / 24 px | |
| Nav and drawer links | Serif 500 | 19 px | |
| Body | Jost 400 | 15 / 16 px | line-height 1.6 |
| Button label | Jost 500 | 13 px | uppercase, letter-spacing 0.12em |
| Small labels, chips | Jost 500 | 12 px | |

The wordmark is "Yeola Paithani House" in Cormorant Garamond italic 500, 22 px on phones and 26 px on desktop, in `peacock`, with a small zari diamond (◆, 6 px) before it. Do not use a script font.

## 3. Shape, spacing and depth

- Photo cards and tiles: corner radius 12 px. Large feature tiles: 16 px.
- Primary buttons: radius 10 px, height 48 px, full width on phones. Secondary and "View all" buttons: pill radius (999 px), height 44 px, padding 0 28 px.
- Chips (care, trust): pill radius, 32 px high, `paper` background, `line` border, a small zari icon.
- No shadows on cards. Drawers and sheets get one soft shadow: `0 -8px 24px rgba(26,42,34,0.10)`.
- Section spacing: 56 px on phones, 96 px on desktop. Page side padding: 16 px on phones, 40 px on desktop, content max width 1320 px.
- Grid gaps: 12 px on phones, 24 px on desktop.
- Photos stay 4:5. Keep `next/image`, `sizes` and reserved space so nothing jumps.

## 4. Shared parts

### 4.1 Announcement bar

A thin `peacock` bar, 32 px high, cream Jost 12 px uppercase text, centred. One sample line, for example "Handwoven in Yeola · Video call before you buy". No offers or timers. Not sticky.

### 4.2 Header

`cream` background, hairline `line` border at the bottom, sticky. It shrinks from 72 to 60 px after 40 px of scroll (no shrink under reduced motion).

- **Phone:** menu icon on the left, wordmark centred, search and shortlist icons on the right. The shortlist icon is a heart with a small `peacock` count badge.
- **Desktop:** wordmark on the left; centred serif nav: Collection, Pure Paithani, Semi Paithani, Bridal, Festive, Our Story, Visit. Search and shortlist icons on the right. Bridal and Festive link to `/edit/bridal` and `/edit/festive`.
- Icons are 22 px line icons in `ink`, each with a 44 px tap area and an aria-label.

**Remove the bottom tab bar.** The header now carries menu, search and shortlist, as on the reference. The saree page keeps its own bottom action bar (5.3) and the collection gets a sticky filter bar (5.2).

### 4.3 Menu drawer (phone and tablet)

- Slides in from the left, 84% of the screen wide (max 380 px), `paper` background, over the `scrim`.
- Top row: close (X) icon on the left, wordmark small on the right.
- Links in serif 19 px, each row 56 px high with a `line` divider: Collection, Pure Paithani, Semi Paithani, Bridal, Festive, Shop by colour >, Shop by motif >, Our Story, Visit us.
- Rows with > open a sub-panel that slides in over the drawer from the right. Its first row is a back row ("< Shop by colour"), then the child links (colours or motifs that have sarees), each linking to `/collection?colour=…` or `?motif=…`.
- At the bottom of the drawer: a full-width `peacock` "Chat on WhatsApp" button and the shop hours in muted 13 px text.
- Close on X, scrim tap, Escape, or swipe left. Trap focus while open and return focus to the menu button on close. Lock page scroll while open.
- Keep it short. This replaces the "no hamburger menus" line in BUILD-SPEC.md.

### 4.4 Search

- Tapping the search icon drops a full-width `cream` panel under the header over the `scrim`: a search icon, a serif placeholder "Search by colour, motif or code", and a close X. The field gets focus.
- As the visitor types (from 1 character), show results in the same panel:
  - "Suggestions": a row of pill terms that scrolls sideways, made from matching colours, motifs and types, with the typed part in bold.
  - Two tabs, "Sarees" and "Collections". The active tab has an `ink` underline, the other is `muted`.
  - Sarees tab: up to 5 rows, each a 56 px 4:5 thumbnail, serif name, code and price.
  - Collections tab: matching edits and filters (Bridal, Pure Paithani, a colour, a motif).
  - A full-width `peacock` pill "View all results" that goes to `/search?q=…` (keep the existing search page, restyled with the new cards).
- Close on X, scrim tap or Escape. Keep the `/search` route working on its own.

### 4.5 Saree card (used everywhere)

- `paper` background, image 4:5 with 12 px radius.
- When a second photo exists, it fades in on hover (desktop only, 300 ms). No hover swap on touch.
- A heart button in the photo's top-right corner, 36 px circle, `paper` at 90% with an `ink` outline heart. Tapping it adds to the shortlist, fills the heart `peacock` and gives a small pop (reduced motion: no pop).
- Under the photo, centred: serif name (2 lines max), then serif price. Under that, a muted 12 px line: "Pure · YP-014". Bridal sarees add a small `wine` "Bridal" text label.
- Reserved and Sold labels are sand pills in the photo's top-left corner.
- The whole card links to the saree page. The heart is a separate button.

### 4.6 Buttons and states

| Button | Rest | Hover (desktop) | Pressed | Disabled | Focus |
|---|---|---|---|---|---|
| Primary (peacock) | `peacock` bg, cream label | `peacock-soft` | scale 0.98 | `sand` bg, `muted` label | 2 px `zari` ring, 2 px offset |
| Secondary pill | transparent, 1 px `ink` border | `ink` bg, cream label | scale 0.98 | `line` border, `muted` label | same ring |
| Sand pill (filter "View results") | `sand` bg, `ink` label | darken 6% | scale 0.98 | — | same ring |
| WhatsApp | `peacock` bg with a WhatsApp line icon | `peacock-soft` | scale 0.98 | — | same ring |
| Text link | `ink`, 1 px underline offset 4 px | underline `zari` | — | — | same ring |

Do not use WhatsApp's bright green anywhere. The icon is enough.

### 4.7 Footer

`peacock` background, `on-dark` text.

- Wordmark in cream, then a short sample paragraph about the shop (two sentences, marked sample in demo mode).
- Three columns on desktop, stacked on phones: "Shop" (Collection, Pure, Semi, Bridal, Festive), "Help" (How to tell a handwoven Paithani, Care, Delivery, Exchanges, Visit us), "Visit" (address, hours, WhatsApp, Call). Column headings in serif 20 px.
- Instagram icon (hidden while the link is empty).
- A thin zari rule and a faint woven border pattern along the top edge, drawn in our own SVG from simple Paithani border shapes (narali triangles or a lotus repeat) in `zari` at 30% opacity.
- Bottom line in `on-dark-muted`: the demo note while `isDemo` is true, and "© Yeola Paithani House (sample)".

## 5. Pages

### 5.1 Home (`/`)

In this order:

1. **Hero slider.** Full width, 4:5 on phones and 16:7 on desktop, 3 slides. Each slide: photo, a cream serif title and short line over a soft bottom gradient, and a primary button. Suggested slides: "Handwoven in Yeola" → Collection; "The bridal edit" → `/edit/bridal`; "Pure or Semi? Learn the difference" → Our Story. Swipe on phones, small arrows on desktop, dots under the slide (active dot `ink`, others `line`). **No autoplay** (BUILD-SPEC rule). Only slide 1's image loads eagerly; it is the LCP image.
2. **New arrivals.** Italic eyebrow "Fresh from the loom", heading "New arrivals". A sideways-scrolling row of saree cards with scroll snap: about 1.4 cards visible on phones, 4 on desktop with a round "Next" arrow on the right edge. Then a centred secondary pill "View all".
3. **Marquee strip.** A `peacock` band, 44 px high, with cream Jost 13 px uppercase phrases separated by small zari diamonds: "Handwoven in Yeola", "Pure and Semi Paithani", "Video call before you buy", "Ships across India", "Ask anything on WhatsApp". It scrolls slowly (40 s per loop) and pauses on hover and touch. Under reduced motion it is static and centred.
4. **Shop by weave.** Italic heading "Find your Paithani". Three tall rounded tiles (radius 16 px, 3:4): Pure Paithani, Semi Paithani, Bridal. Each has a dark pill label at the bottom centre (`peacock` at 90%, cream serif 16 px). Phones: a sideways row showing 1.3 tiles. Desktop: 3 across.
5. **Bridal edit.** A `wine` section. Italic eyebrow "For the wedding day", heading "The bridal edit", one sentence, then 2 columns of bridal saree cards on phones (4 on desktop) with cream text under the cards, and a cream outline pill "See the bridal edit".
6. **Our motifs.** Italic heading "Read the pallu". Full-width rounded close-up tiles, one per motif that has sarees (Mor, Kamal, Muniya, Asawalli, Hans…), each a pallu close-up photo with the motif name in cream serif, underlined, at the bottom left. Links to `/collection?motif=…`. Phones: stacked, 16:9 each. Desktop: 2 × 2.
7. **Shop statement.** Centred on `cream`: a short serif paragraph (22 / 28 px), for example "Every Paithani here is woven slowly, by hand or on our looms in Yeola, and we'll show you the reverse of the motif on a video call before you decide." Then a text link "Our story".
8. **Loom story.** A `peacock` section with a framed image (a cream inner border 8 px in from the photo's edge). Small cream eyebrow, serif heading "From yarn to pallu", a centred paragraph, and 2 slides with dots that swipe (design and yarn; loom and finish). Desktop: image left, text right.
9. **Tabbed row.** Two tabs, "Pure Paithani" and "Semi Paithani" (active tab `ink` with an underline). Under them, a sideways row of cards like New arrivals, and a "View all" pill that follows the active tab.
10. **Look of the week.** Italic heading "Look of the week". One large styled photo with 1 or 2 round hotspots (16 px `cream` dot in a 32 px ring, gentle pulse; static under reduced motion). Tapping a hotspot opens a small card: thumbnail, serif name, price, "View saree" link. On desktop the card sits beside the photo; on phones it opens as a bottom sheet. Mark the photo "Sample" in demo mode.
11. **Customer brides.** Keep this section, restyled as rounded tiles in a sideways row, still labelled "Sample photo" in demo mode. No names, quotes or ratings.
12. **Why buy here.** A trust grid, 2 × 2 on phones and 4 across on desktop, each a thin zari line icon (48 px) over a serif caption and one muted line: "Handwoven in Yeola", "Video call before you buy", "Reverse-of-motif check", "Ships across India". Use our own SVGs.
13. **Visit us.** Address, hours and two buttons (WhatsApp, Call), with a rounded shop-front placeholder photo beside it on desktop.
14. Footer.

### 5.2 Collection (`/collection`) and edit pages (`/edit/[slug]`)

- Title area: italic eyebrow (for example "All sarees") and serif heading, centred, with the count in muted text ("10 sarees").
- **Sticky filter bar** under the header: two equal halves split by a hairline, "Filter" with a sliders icon on the left and "Sort by" with a chevron on the right. Active filters show as a count, for example "Filter (2)". Under it, a row of removable chips for active filters, with "Clear all".
- **Filter drawer:** slides in from the right, 86% wide (max 420 px), `paper`, over the scrim. Serif "Filters" title with X. Accordions with chevrons and hairlines: Pure or Semi, Colour, Pallu motif, Price band, Occasion, Availability (hide Sold). Options are checkboxes with counts. Hide options with no sarees. At the bottom, a sticky full-width sand pill "View 6 sarees" (the live count) that closes the drawer, and a text link "Clear all". Filters stay in the URL query.
- **Sort sheet:** a bottom sheet over the scrim, up to 70% of the screen tall, rounded top corners (16 px) and a small grab handle. Centred serif "Sort by" title, X on the right, a hairline, then options in Jost 15 px, 52 px rows: Featured, Newest, Price low to high, Price high to low. The selected option is `ink` with a check, the rest `muted`. Choosing one applies it and closes the sheet. Desktop: the same options as a small dropdown under "Sort by".
- **Grid:** 2 columns on phones, 3 on tablets, 4 on desktop. Remove the 1 or 2 column toggle. Sold sarees still sort to the end.
- Edit pages use the same layout, with a short intro under the heading. The Bridal edit uses `wine` for its eyebrow and heading rule.

### 5.3 Saree page (`/s/[slug]`)

1. **Gallery.** Full-bleed swipeable gallery on phones with scroll snap, then a row of square thumbnails (64 px, radius 8 px); the active one has a 1.5 px `ink` border. A round `peacock` zoom button (40 px, cream magnifier icon) in the bottom-right of the photo opens a full-screen viewer with pinch zoom and swipe. Desktop: thumbnails in a column on the left, main photo on the right, gallery sticky while the details scroll. A slim dot indicator under the phone gallery is fine.
2. Serif title, then code and Pure or Semi in muted 13 px, then the serif price. Status label if Reserved or Sold.
3. **Main buttons:** full-width primary "Ask on WhatsApp" (radius 10 px), and under it a full-width secondary pill "Add to shortlist" with a heart. Sold: "Ask for a similar saree", and shortlist disabled, as before.
4. **Assurance chips:** one row of three pill chips with small zari icons: "Handwoven" for Pure or "Power loom" for Semi, "Video call", "Reverse check". These come from the data; never claim Silk Mark unless `silkMark` is true.
5. Helper links: "How to tell a handwoven Paithani" and "Book a video call", as before.
6. Short description, then the details list with bold Jost 500 labels: Fabric, Zari, Pallu motif, Border, Length, Blouse piece.
7. **Accordions** with a + that turns into −, hairlines between: Care, Delivery, How payment works, Exchanges, About the shop. Closed by default. Sample text as before.
8. **Caring for your Paithani:** 4 small tiles in a 2 × 2 grid, each a thin zari line icon and one short line (dry clean only; store in muslin; refold every few months; keep away from perfume). Our own icons.
9. **You may also like:** a sideways row of cards (same colour or motif first).
10. Trust grid (as on Home, smaller).
11. Footer.

**Bottom action bar (phones):** after the main buttons scroll out of view, a bar slides up from the bottom, `cream` with a top hairline and soft shadow: a small thumbnail and price on the left, a heart button, and a `peacock` "Ask on WhatsApp" button on the right. It hides again when the main buttons are back in view. Respect the iPhone safe area at the bottom.

### 5.4 Shortlist (`/shortlist`)

Keep the flow. Restyle: serif heading "Your shortlist" with a count, rounded rows (thumbnail 72 px, serif name, code, price, remove X), the optional fields as rounded inputs with Jost labels, and a full-width `peacock` "Send on WhatsApp" button, sticky at the bottom on phones. Empty state: a thin zari heart icon, one calm line, and a pill "Browse the collection".

### 5.5 Our Story (`/story`) and Visit (`/visit`)

Restyle only: italic eyebrows, serif headings, rounded framed images, the five story steps as alternating image-and-text rows (stacked on phones), the "How to tell a handwoven Paithani" guide as accordions, and a `peacock` band for the call-to-action. Visit gets a rounded map placeholder, the hours as a small table, and WhatsApp, Call and Video call buttons.

## 6. Phone first (most important)

Sanket will judge this on his phone. Build and check every part at 390 px first, then 360 px, then widen.

- **Header:** 60 px after scroll, three icons and the wordmark never overlap at 360 px (shrink the wordmark to 19 px there if needed).
- **Drawers and sheets:** menu from the left, filters from the right, sort and "look of the week" from the bottom, search from the top. All use the same scrim, the same 320 ms ease-out slide, focus trap, Escape to close, scrim tap to close, and body scroll lock. Swipe to close on the side drawers and a downward drag on the bottom sheets.
- **Sticky layers, in this stacking order:** header, then the collection filter bar under it; the saree page's bottom action bar; nothing else sticky. They must never cover the content they belong to. Add bottom padding to the page equal to the bar's height plus `env(safe-area-inset-bottom)`.
- **Sideways rows** (New arrivals, tiles, tabbed row, You may also like, search suggestions): native scroll with `scroll-snap-type: x mandatory`, the next card peeking about 40% in, no visible scrollbar, and 16 px padding at both ends.
- **Grids:** 2 columns at 360 to 767 px. Card names never break the grid; clamp to 2 lines.
- **Gallery:** swipe with snap, thumbnails scroll sideways, the zoom viewer supports pinch, and a swipe down closes it.
- **Tap targets:** at least 44 × 44 px, including hearts, X buttons, dots (give dots a larger invisible hit area), tabs and accordion rows.
- **Tap feedback:** every button and card gets a quick pressed state (scale 0.98 or a darker fill, 100 ms). Turn off the grey tap highlight (`-webkit-tap-highlight-color: transparent`) and rely on our pressed state and focus ring.
- **Keyboard on phones:** the search field and shortlist inputs must not be hidden behind the on-screen keyboard; the sticky "Send on WhatsApp" bar moves above it or hides while typing.
- **Text:** body 15 px minimum, no text smaller than 12 px.
- No sideways scrolling of the whole page at 360 px. Check every page for it.

## 7. Motion (keep today's work, adapt it)

Keep the page fades, photo fade-ins, scroll reveals and tap and hover responses. Fit them to the new parts:

- Page change: the current fade (keep timing).
- Photos: the current fade-in, now inside rounded frames.
- Scroll reveals: section headings and card rows rise 12 px and fade in, cards staggered by 40 ms, once only.
- Drawers and sheets: 320 ms slide with ease-out, scrim fades in 200 ms.
- Header shrink, heart pop, card hover photo swap, marquee and hotspot pulse as described above.
- The saree page's bottom bar slides up 240 ms.
- Under `prefers-reduced-motion: reduce`: no slides (drawers and sheets appear with a quick fade or instantly), no marquee movement, no pulse, no reveals, no heart pop, no header shrink. Everything still works.
- No autoplay anywhere.

## 8. Speed

Same targets as BUILD-SPEC.md: Lighthouse mobile Performance 90 or higher, LCP under 2.5 s with margin, layout shift under 0.1.

- The hero's first slide is the only eager image on Home; other slides load when swiped to. Keep today's hero quality setting.
- On the saree page only the first gallery photo is eager.
- Load the two fonts with `next/font`, subset Latin, only the weights in part 2.
- Drawers, sheets, the zoom viewer and the search panel load their code on first open (dynamic import), not with the page.
- Sideways rows must not load all images up front: lazy-load off-screen cards.
- The marquee and hotspots are CSS only.

## 9. Checks before you report

Run everything from BUILD-SPEC.md part 10 except check 12 (deploy). Also:

1. Phone view at 390 px and 360 px on Home, Collection, Bridal edit, one saree page, Shortlist, Story and Visit: screenshots of each, top and scrolled.
2. Open and close the menu drawer and a sub-panel, the search panel (type "mor" and "yp-0"), the filter drawer (apply two filters, check the URL and the live count), the sort sheet and the zoom viewer, with touch, keyboard and Escape.
3. On a saree page, scroll until the bottom action bar appears, send a WhatsApp enquiry from it, and check the message matches BUILD-SPEC part 5.
4. Add three sarees from cards with the heart, check the header badge count, then send the shortlist.
5. `/edit/bridal?ref=wedding-ad` still ends the message with `Ref: wedding-ad`.
6. Reduced motion: repeat check 2 and confirm nothing slides, scrolls by itself or pulses.
7. Keyboard and screen reader labels for the header icons, drawers, sheets, tabs, sideways rows, gallery and accordions. Focus returns to the button that opened each panel.
8. Lighthouse mobile, three runs, on Home, Collection and one saree page. Report LCP for each.
9. Search the code and the rendered pages for any offer, timer, struck price, percentage badge, rating or customer count. There must be none.
10. Update `DESIGN.md` with the new tokens, type, shapes and motion, and say in it that the drawer replaces BUILD-SPEC's "no hamburger" rule and the header replaces the bottom tab bar.

Then report: what changed page by page, screenshots at 390 px, check results, anything you couldn't do, and LCP numbers. **Do not deploy.**
