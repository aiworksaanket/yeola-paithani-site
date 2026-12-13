# Design system: Yeola Paithani House

Recorded from the shipped site, not from intentions. Source of truth for tokens: `app/globals.css`.
The redesign spec, `docs/GEHEN-REDESIGN-SPEC.md` (13 Dec 2026), set the values here and overrides
BUILD-SPEC.md part 2 where the two differ. Everything else in BUILD-SPEC still holds.

**Second Gehen pass (14 Dec 2026).** Sanket asked for the site to look much more like gehen.in, the
footer included. Layout, section order, cards, buttons, the saree page and the end section now follow
Gehen closely, with only our own name, photos, wording, icons and drawing. Not copied: Gehen's photos,
text, logo, illustration, offers, press logos, reviews or struck prices. The notes below are updated
to match.

## Character

A calm boutique. Warm silk-cream pages, deep peacock green for actions and bands, zari gold for fine
lines and icons only. Serif for anything a shopper reads as the shop's voice; a clean sans for the rest.
The sarees (photos) carry the colour. No offers, timers, struck prices, percentage badges, ratings or
customer counts, anywhere.

## Colour

| Token | Hex | Use | Never |
| --- | --- | --- | --- |
| `cream` | #FCF7EF | Page background, header, menu drawer | |
| `paper` | #FFFDF9 | Cards, search panel, sheets, chips, filter drawer | |
| `peacock` | #1F3B37 | Announcement bar, primary buttons, footer, marquee, loom and story bands | |
| `peacock-soft` | #2C4F49 | Hover and pressed peacock | |
| `ink` | #22302B | Body text, icons | |
| `heading` | #1A2A22 | Headings, saree names, prices | |
| `muted` | #6A746E | Secondary text (4.5:1 on cream) | |
| `zari` | #A8834A | Rules, line icons, diamonds, marquee marks, the saved state of the card "+" | Text |
| `zari-text` | #8A6A35 | Gold eyebrow text (4.7:1 on cream) | |
| `sand` | #D8C7AE | Sand pills (Reserved, Sold, "View n sarees"), placeholders | |
| `line` | #E4DDD2 | Hairlines | |
| `wine` | #6B2232 | Bridal only: the bridal edit page's heading and rule | Anywhere else |
| `on-dark` / `on-dark-muted` | #FCF7EF / #B9C4BE | Text on peacock or wine | |
| `scrim` | rgba(26,42,34,0.45) | Behind every drawer and sheet | |

Tailwind's default palette is switched off (`--color-*: initial`), so only these exist. WhatsApp's own
green is never used; a line icon stands for it.

## Type

- **Arapey 400**, upright and italic (Gehen's serif): headings, saree names, nav and drawer links,
  sheet and accordion titles, footer headings; italic for eyebrows and for headings that stand alone
  ("Find your Paithani", "Read the pallu", "Look of the week"). Arapey has one weight, so nothing asks
  for a bolder one, and `font-synthesis-weight: none` stops a fake bold.
- **Roboto 400 and 500**: body, prices on cards, labels, badges, footer text and links, all button labels.
- **Cormorant Garamond italic 500** for the wordmark only, so the shop name keeps its own look.
- Scale (phone / desktop): hero 34 / 56, section heading 28 / 40, eyebrow 15 / 16 italic, card name
  16 / 17 serif, card price 14 sans, saree title 28 / 36, saree price 22 / 24, desktop nav 15 serif,
  body 15 / 16 at 1.6, button 13 uppercase with 0.13em tracking, small labels 12. Nothing smaller than
  11 px (the tile labels).
- Numbers in the serif use lining, tabular figures.
- Wordmark: "◆ Yeola Paithani House", italic serif 22 / 26 px (19 px under 375 px wide), in peacock with
  a 6 px zari diamond. No logo file, no script font.

## Shape, space and depth

- Radius: cards and photos 12 px, feature tiles 16 px, every button 16 px (no pills). The motif tiles
  on Home are square-cornered with 6 px gaps, edge to edge.
- Main buttons 48 px tall, full width on phones. "View all" and other short calls are the dark
  peacock button, 44 px tall (`btn btn-primary btn-compact`); on dark bands an outline cream button.
- No shadows on cards. Drawers, sheets and the saree page's bottom bar share one soft shadow,
  `0 -8px 24px rgba(26,42,34,0.10)`.
- Section spacing 40 px on phones (Sanket asked for less gap, 13 Dec 2026; was 56), 72 px on desktop (`section-y`; was 96, now closer to Gehen). On phones the "View all" buttons sit 24 px under their rows and New arrivals starts 28 px under the hero. Page padding 16 px / 40 px, content
  up to 1320 px (`page-x`). Grid gaps 12 px / 24 px.
- Photos are 4:5 unless a tile says otherwise (weave tiles 3:4, motif tiles 3:2 on phones and a fixed-height mosaic on desktop, hero 12:5 on desktop with the photo in its left half),
  always with reserved space.
- Touch targets at least 44 × 44 px, dots and card buttons included (a 32 px square "+" sits in a 44 px button).

## Shared parts

- **Announcement bar**: thin peacock bar, one calm line, not sticky. No demo strip and no "sample"
  wording anywhere a visitor reads (Sanket, 13 Dec 2026). `isDemo` now only keeps search engines away.
- **Header** (replaces BUILD-SPEC's bottom tab bar): sticky cream bar, 72 px, settling to 60 px after
  40 px of scroll. Phones and tablets: menu, centred wordmark, search, shortlist heart with a peacock
  count badge. From 1024 px: wordmark, centred serif nav (Collection, Pure, Semi, Bridal, Festive,
  Videos, Our Story, Visit), search, shortlist.
- **Menu drawer** (this replaces BUILD-SPEC's "no hamburger menus" rule, per the redesign spec): from the
  left, 84% wide (max 380 px), paper. Serif rows 56 px; "Shop by colour" and "Shop by motif" open a
  sub-panel over it. A peacock "Chat on WhatsApp" button and the hours at the bottom.
- **Search panel**: drops from the top, field focused. Suggestions (typed part bold), Sarees and
  Collections tabs, "View all results" to `/search?q=…`.
- **One `Sheet` component** (`components/Sheet.tsx`) for every panel: same scrim, 320 ms slide, focus
  trap, Escape and scrim tap to close, swipe to close (sideways for side drawers, down from the grab
  handle for bottom sheets), page scroll locked, focus handed back to the opener. Panel code loads on
  first open.
- **Saree card** (Gehen-style): 4:5 photo with a small square peacock "+" in its bottom right corner
  (adds to the shortlist; it turns zari with a tick once saved; Sold sarees have none) and a sand
  Reserved / Sold pill top left; under it the centred serif name (2 lines max), then the price in sans
  with the code in small muted text. A second photo fades in on hover (mouse only). The whole card
  links; the "+" is its own button.
- **Drape video cards** (`components/VideoShelf.tsx`, Sanket's video section, 13 Dec 2026): tall 9:16
  frames with the card radius, a small dark play mark bottom left and the same square "+" bottom right; under them
  the serif name, a muted "Pure · YP-014" line and the price. No view counts, likes or struck prices.
  On Home: about 2.2 cards on a phone, a peacock "See all videos" tile last; a "Pause videos" control
  (sand-ringed circle, uppercase label) and a "View all" link above the row. Clips are muted, looping
  and silent; nothing loads until the row is 300 px away; two at most play on phones and six from 768 px (every card on screen), only cards 60% on screen.
- **Video player** (`components/VideoPlayer.tsx`, loaded on first tap): full screen on deep green
  (`heading`), one clip per screen snapping as it is swiped up or down, a thin zari progress line,
  "2 / 8" and a close X over the top, and a paper sheet with rounded top corners below: name, code,
  price, peacock "Ask on WhatsApp", and "Add to shortlist" / "View saree" pills. On desktop the clip is
  a centred column with round up and down arrows beside it.
- **Sideways rows**: native scroll with snap, the next card peeking in, no scrollbar, 16 px end padding;
  round arrows on desktop.
- **End of every page** (`components/Footer.tsx`, in Gehen's three-band style): (1) four reasons to buy
  here on paper, a 52 px thin zari icon over a serif caption, 2 × 2 on phones and 4 across on desktop;
  (2) the peacock footer: wordmark, a short note about the shop with the address, hours, WhatsApp and
  Call, then Shop and Help link lists (side by side on phones; four columns on desktop), and
  "© Yeola Paithani House"; (3) a band of women in Paithani sarees with bindi, nath and gajra, cut at
  the waist, drawn for this site from simple shapes (`public/art/footer-women.svg`, made by
  `node scripts/make-footer-art.mjs`; 230 px tall on phones, cropped to the middle, 250 px on desktop).

## Pages

- **Home**, in Gehen's order: full-width hero slider (3 slides, swipe, dots on the photo, no autoplay;
  only slide 1 eager; on desktop the photo fills the left half and the words sit on peacock on the
  right), New arrivals row with a dark "View all", the marquee, "See it drape" video row, Find your
  Paithani (four tiles: Pure, Semi, Bridal, Festive, with small dark uppercase labels), the bridal edit
  as a 2 / 4 grid on cream, Read the pallu (edge-to-edge close-ups; a wide-and-narrow mosaic on desktop),
  a peacock statement band with an outline "Our story" button running straight into the peacock loom
  story, the Pure / Semi tabbed row, Look of the week (desktop: the saree card beside the photo from the
  start; phones: a full-width "View this saree" button under it), and "Worn on the day" bride photos with
  a "See the bridal edit" button. The reasons to buy and the shop's visit details now live in the end
  section on every page.
- **Collection and edits**: centred eyebrow, heading and count; a sticky Filter | Sort bar under the
  header; removable chips with "Clear all"; 2 / 3 / 4 columns. Filter drawer from the right with
  accordions and checkboxes with counts (several values per filter, comma-separated in the URL), a live
  sand "View n sarees" button. Sort sheet from the bottom on phones, a small menu on desktop
  (`?sort=newest|price-asc|price-desc`). Sold sarees always last.
- **Saree page** (Gehen-style): phones: full-bleed swipeable gallery with dots and 64 px thumbnails;
  desktop: every photo stacked down the page with a sticky column of thumbnails on the left that scroll
  to each. A round peacock zoom button at the top right opens the full-screen viewer (swipe, pinch,
  double-tap, swipe down or Escape to close). WhatsApp button, then an outline "Add to shortlist";
  assurance badges from the data (a small round peacock icon and a label; Silk Mark only when true);
  details as "Fabric: Silk" lines; + / − accordions. Then, across the page between hairlines, "Caring
  for your Paithani" (four large thin icons with a line each) and You may also like. On phones a bottom
  bar (thumbnail, price, heart, WhatsApp) slides up once the main buttons have scrolled away.
- **Shortlist**: rounded rows, rounded fields, a peacock "Send on WhatsApp" bar sticky at the bottom on
  phones that steps back into the page while a field has focus. Empty state: thin zari heart, one line,
  a pill to the collection.
- **Videos** (`/watch`, "Videos" in the menu's shop links, the header and the footer's Shop column):
  eyebrow "In motion", heading, a zari rule, one line, the count, then the video cards in 2 / 3 / 4
  columns. The order is `content/videos.json`; Sold sarees and sarees missing a file drop out.
- **Story and Visit**: italic eyebrows, framed rounded photos, story steps as alternating rows, the
  guide and the care, delivery and exchange notes as accordions (the footer's Help links land on them),
  a peacock call-to-action band; Visit has a map placeholder, an hours table and three buttons.

## Motion

Calm and slow-settling. Opacity and transform only; `cubic-bezier(0.22, 1, 0.36, 1)` for most things,
`cubic-bezier(0.32, 0.72, 0, 1)` for panel slides. Sanket asked for motion on 13 Dec 2026, in place of
BUILD-SPEC's "keep motion light" rule.

- **Page to page**: old page fades out in 160 ms; the new one rises 12 px and fades in over 420 ms
  (`components/PageTransition.tsx`, keyed by address, so filter and sort changes stay still).
- **Photos**: fade in over 600 ms once loaded, inside their rounded frames. Eager photos never fade.
- **Scrolling**: headings and card rows below the fold rise 12 px into view, once, 40 ms apart when
  several arrive together. Nothing on the first screen waits (`components/Reveal.tsx`).
- **Panels**: drawers and sheets slide in 320 ms; the scrim fades in 200 ms. The saree page's bottom bar
  slides up in 240 ms. The header settles from 72 to 60 px.
- **Touch and hover**: buttons, cards and tiles settle to 98% when pressed (100 ms); the card "+" pops once
  when saving; card photos swap to the second photo on hover; tile photos lean in slowly on hover.
- **Marquee**: a peacock ribbon 64 px tall on phones, 88 px on desktop (Sanket asked for it thicker, 13 Dec 2026; taller again in the Gehen pass), sentence-case phrases between small zari flower-in-a-diamond marks drawn for this site; one slow loop (40 s), paused on hover and touch. **Hotspot**: a gentle ring pulse.
- **Drape videos** are the one thing that moves by itself: muted clips in view, two at most on phones and six on larger screens, and only
  after the visitor's first scroll, touch, key press or mouse move (so a clip never becomes the page's
  LCP). They stay still under reduced motion, Data Saver, 2G, a hidden tab, an open player, or after
  "Pause videos" (remembered for the visit); "Play videos" starts them anyway. Each clip fades in over
  its poster (500 ms). The player rises in (320 ms) and its sheet slides up after it.
- No other autoplay. Under `prefers-reduced-motion: reduce`: no slides (panels just appear), no
  marquee movement (the phrases sit still and centred), no pulse, no reveals, no heart pop, no header
  shrink. Everything still works.

## Copy

All words in `content/en.ts`; shop details and hours in `content/site.ts`. Plain, calm, first person
plural ("we"). No hype, no urgency, no claims of GI status, awards, years or certificates. No
"sample" or "demo" labels, and no claim that a photo is a customer's.
