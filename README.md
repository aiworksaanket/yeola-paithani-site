# Yeola Paithani House: catalog demo

A mobile-first catalog for a Paithani saree shop. Shoppers browse, save sarees to a shortlist
on their phone, and send the shortlist to the shop on WhatsApp. There is no cart and no checkout.

**Everything in it is sample data**: the sarees, prices, address and hours. Every photo is a
placeholder. A strip at the top of each page says so while `isDemo` is on.

## Run it locally

Needs Node.js 20.9 or later.

```bash
npm install
npm run dev
```

Open http://localhost:3000. To see the production build instead:

```bash
npm run build && npm start
```

## Checks

| Command | What it does |
| --- | --- |
| `npm test` | Unit tests: WhatsApp messages, ref rules, filters, search, sheet parsing |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm run photos` | Process the images in `photos-inbox/` and list the ones still missing |
| `npm run videos` | Turn real drape clips in `videos-inbox/` into the poster, row and full files in `public/videos/` (ffmpeg comes from the `ffmpeg-static` dev dependency) |
| `npm run videos:placeholders` | Make placeholder clips from each listed saree's first three photos; skips sarees that already have files, `-- --force` remakes |
| `node scripts/make-footer-art.mjs` | Redraw the band of women in Paithani sarees at the end of every page (`public/art/footer-women.svg`) |
| `node scripts/compare-shots.mjs before\|after` | Save phone and desktop screenshots of Home, a saree page and the footer to `docs/gehen2-screens/` (needs the site running on port 3108) |
| `node scripts/videos-check.mjs` | Browser checks for the video row, player and Videos page: loading, at most 2 playing, pausing, reduced motion, Data Saver, 2G, player keys, focus, back button, WhatsApp, shortlist. Screenshots in `docs/video-screens/` |
| `node scripts/e2e.mjs` | Browser checks at 360 and 390 px: filters, shortlist, every WhatsApp message line by line, Sold and Reserved, ref, keyboard, labels, reduced motion, no pop-ups. Add `--prices-off` or `--demo-off` after flipping those settings |
| `node scripts/lighthouse.mjs [paths]` | Lighthouse mobile on Home, Collection and one saree (or the paths given, e.g. `/watch`) |
| `node scripts/shoot.mjs <dir> 360,390,768,1280,1440 / /collection` | Screenshots |

The browser scripts need `npm run build` first. They start and stop their own server and use the
Google Chrome installed on the Mac (set `CHROME_PATH` to use another). WhatsApp links are
intercepted, so nothing is sent.

## Settings

Shop details and switches are in `content/site.ts`:

- `shopName`, `address`, `hours`, `whatsappNumber`
- `mapUrl`, `googleReviewsUrl`, `instagramUrl`: each link stays hidden while it is empty
- `showPrices`: `false` shows "Price on request" everywhere and leaves prices out of messages
- `isDemo`: `false` removes the demo strip and lets search engines index the site

All words on the site are in `content/en.ts`.

## Environment variables

All optional. See `.env.example`.

| Variable | Used for | When empty |
| --- | --- | --- |
| `SHEET_CSV_URL` | The owner's Google Sheet, published as CSV | Uses `data/sarees.sample.json` |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Where WhatsApp messages go | The `91XXXXXXXXXX` placeholder |
| `NEXT_PUBLIC_SITE_URL` | Saree links inside messages | The address in the browser |
| `NEXT_PUBLIC_META_PIXEL_ID` | Meta Pixel | The Pixel is not loaded |

## The catalog sheet

The owner keeps the catalog in a Google Sheet with these columns (see `docs/sample-sheet.csv`):

`code, name, type, colour, motif, border, price, status, photos, video, occasions, new, silk_mark, description, fabric, zari, length, blouse_piece`

- `type` is `Pure` or `Semi`; `status` is `Available`, `Reserved` or `Sold`; `new` and `silk_mark` are `yes` or `no`.
- `price` is a number in rupees; `₹18,500` is accepted too.
- `occasions` is a comma list, e.g. `Bridal, Festive`. Each occasion gets a page at `/edit/<occasion>`.
- `photos` is a comma list of file names in `public/images/sarees/`.

The site reads the sheet at most every 5 minutes. A row with a missing code, name, type, price or
status, or a code used twice, is skipped and logged as `[catalog] skipped sheet row N: …` in the
Vercel function logs. The rest of the catalog still shows. If the sheet cannot be read at all, the
site keeps showing the last version it read successfully.

Owner instructions in plain English: `docs/OWNER-GUIDE.md`.

## Photos

Every image the site uses is listed in `docs/PHOTO-LIST.md` (62 in all). To add them, save the raw
files in `photos-inbox/` under their final names (`hero.png`, `yp-014-1.png`, `story/loom.png`,
`brides/bride-1.png` …) and run:

```bash
npm run photos
```

It center-crops each to 4:5, resizes to 1600 × 2000, saves an sRGB JPEG under 600 KB in the right
`public/images/` folder, and lists the images still missing. The inbox files are never changed.
Restart `npm run dev` or rebuild to see new photos. The home, story and bride paths are in
`content/images.json`.

Saree photos go in `public/images/sarees/`, named after the saree code in lower case:

| File | View |
| --- | --- |
| `yp-014-1.jpg` | Full drape |
| `yp-014-2.jpg` | Pallu |
| `yp-014-3.jpg` | Border |
| `yp-014-4.jpg` | Reverse of the pallu |
| `yp-014-5.jpg` | Folded |
| `yp-014.mp4` | Short video |

Upload photos about 1600 px wide in a 4:5 (portrait) shape. The site makes AVIF and WebP copies
itself. A photo that is listed but missing shows the "Sample photo" placeholder, never a broken
image. The home page photo is `public/images/hero.jpg`.

## Measuring WhatsApp taps

Each tap on a WhatsApp button sends:

- a Meta Pixel `Contact` event (only when `NEXT_PUBLIC_META_PIXEL_ID` is set), with the saree codes and the ad ref
- a Vercel Web Analytics custom event `whatsapp_tap` with `type`, `codes` and `ref`

Two things to know:

1. **These count taps, not messages sent.** Someone can open WhatsApp and close it without sending.
2. **Vercel custom events need the Pro or Enterprise plan.** On the Hobby plan, page views are
   counted but `whatsapp_tap` is not. Turn on Web Analytics in the Vercel project first.

The Pixel loads only after the page is interactive. If the site will run ads to visitors in places
that need cookie consent, add a consent step before turning the Pixel on.

## Ad links

Add `?ref=<name>` to any link in an ad, for example `/edit/bridal?ref=wedding-ad`. The ref is kept
for the visit and added as the last line of every WhatsApp message (`Ref: wedding-ad`), so the shop
can see which ad a chat came from. `utm_campaign` is used when there is no `ref`. Only letters,
digits and hyphens are kept, up to 40 characters.

## Hosting

Made for Vercel's default `.vercel.app` address. Pages are built ahead of time and refreshed from
the sheet every 5 minutes. This demo has not been deployed.

## Where things are

```
app/            pages: / collection s/[slug] shortlist story visit edit/[slug] search
components/     UI pieces
content/        site.ts (shop settings) and en.ts (all words)
data/           sarees.sample.json
lib/            catalog, sheet parsing and checks, filters, WhatsApp messages, ref, shortlist
tests/          unit tests
scripts/        browser checks, Lighthouse, screenshots
docs/           OWNER-GUIDE.md, RESEARCH.md, sample-sheet.csv
```
