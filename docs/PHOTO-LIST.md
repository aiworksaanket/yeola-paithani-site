# Photo list

Every image the site needs, to replace the "Sample photo" boxes. Nothing in the code has been
changed for this list.

**Total: 62 images.** That's 1 home photo, 50 saree photos (10 sarees × 5 views) and 11 story and
shop photos. Optional extras: 10 short saree videos (`yp-xxx.mp4`).

## How to add them

1. Save each ChatGPT image in `photos-inbox/` under its final name, any of .png/.jpg/.webp:
   `hero.png`, `yp-014-1.png` … `yp-071-5.png`, `story/loom.png`, `story/step-1-design.png`,
   `brides/bride-1.png` and so on (names below, without `public/images/`).
2. Run `npm run photos`. Each image is cropped to 4:5 from the centre (a tall 2:3 image loses equal
   amounts at the top and bottom), resized to 1600 × 2000, saved as an sRGB JPEG under 600 KB in the
   right `public/images/` folder, and the script lists the images still missing.
3. Restart `npm run dev` (or `npm run build` again) to see them.

Every slot below is wired up. A missing file shows the "Sample photo" placeholder. The saree
photos are already listed in `data/sarees.sample.json`. ChatGPT's 1024 × 1536 images get
enlarged about 1.6× to reach 1600 × 2000. They're fine for the demo, and larger sources look sharper.

While `isDemo` is on, the bride photos are captioned "Sample photo" and the section says they are
samples. With `isDemo` off they read "Customer photo, shared with permission". By then they
must be real customers' photos. Likewise, "Every saree is photographed as it is" should only stay
once the saree photos are real.

**Pure vs Semi must look different.** The Our Story guide tells shoppers to turn the pallu over. A
handwoven Pure Paithani looks almost the same on the back; a Semi shows loose thread floats. Photo 4
(reverse) of each saree has to show this, or it contradicts the guide.

## Size, format and crop (all images)

| | |
| --- | --- |
| Shape | **4:5 portrait**, every image on the site |
| Size | **1600 × 2000 px** |
| Format | **JPEG** (`.jpg`), sRGB. The site makes AVIF and WebP copies itself |
| File size | Aim for 300–500 KB (JPEG quality about 80). Keep each under 600 KB |
| Crop | Every frame is 4:5 on phone, tablet and desktop, so a 4:5 image is **never cropped**. What you make is what shows. Only the size changes: from a 96 px home tile, up to about 800 px wide on a large desktop screen |
| Keep clear | **Top-right corner** (about 15% of the width and height): the heart button sits there on saree cards. **Bottom-left corner** (about 30% wide × 10% high): the "Reserved" / "Sold" label sits there. Keep faces, the pallu motif and the border out of both corners |
| Safe area | Keep the subject inside the middle 85% of the frame. Small thumbnails (64–112 px) have to read at a glance |

## Brand rules (from DESIGN.md)

- **The saree carries the colour.** Backgrounds stay quiet and warm: ivory (#F7F2EA), stone
  (#E6DED2), off-white plaster, pale undyed cotton, light wood.
- **Light:** soft, even daylight from a window. No hard flash shadows, no dramatic spotlights, no
  coloured gels, no heavy vignettes.
- **Mood:** calm, honest, close to how the saree looks in the shop. Colours true to life, not boosted.
  The zari should read as metal thread, not glowing gold.
- **Avoid:** busy or patterned backdrops; props that compete (flowers, jewellery piles, rangoli);
  saturated backgrounds, especially another green, wine or gold that fights the brand colours;
  filters, haze, lens flare; the "AI glow" look; extra hands or fingers; garbled motifs.
- **No text, logos, watermarks, badges or prices in any image.** The site never puts text over a
  photo. The home title sits beside the photo on desktop and below it on phones.
- **Sold sarees** are shown dimmed by the site. Don't dim the file.

## The 62 images

### Home

| # | File | Where it appears | What it shows | Saree |
| --- | --- | --- | --- | --- |
| 1 | `public/images/hero.jpg` | Home, first screen (top on phones, right half on desktop) | A model wearing a Pure Paithani, full length or knee up, pallu over the shoulder facing the camera. Quiet shop or plaster wall behind | Best as YP-014 Rani pink with peacock pallu, so it matches the first saree shown |

The three "ways in" tiles on Home (Bridal, Pure, Semi) reuse saree photos automatically:
`yp-014-1.jpg` for Bridal and Pure, `yp-031-1.jpg` for Semi. No extra files are needed.

### Saree photos: 5 per saree, in `public/images/sarees/`

Every saree uses the same five views. **1** shows on cards everywhere (Collection, Home New
arrivals, Bridal and Festive pages, Search, Shortlist) and first on the saree page. **2–5** show in
the saree page gallery.

| View | File ending | What it shows |
| --- | --- | --- |
| 1 Drape | `-1.jpg` | A model wearing the saree, full length, pallu over the shoulder so the motif shows. Head may be cropped at the top. Plain warm background |
| 2 Pallu | `-2.jpg` | The pallu spread out flat or hung straight, motif filling most of the frame. Saree only |
| 3 Border | `-3.jpg` | Close-up of the border and some body, at an angle so the zari catches the light. Saree only |
| 4 Reverse | `-4.jpg` | The back of the pallu motif, close-up. Pure: neat, almost the same as the front. Semi: loose thread floats visible |
| 5 Fold | `-5.jpg` | The saree folded the way the shop stacks it, border and a piece of pallu showing on top. On cloth or wood |

| # | Files | Saree | Colour | Pallu motif | Border | Type, status | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2–6 | `yp-014-1.jpg` … `yp-014-5.jpg` | YP-014 Rani pink Pure Paithani | Rani pink | Mor: a pair of peacocks | Narali, gold zari | Pure, Available, New, Bridal + Festive | Also used for the Bridal and Pure home tiles |
| 7–11 | `yp-022-1.jpg` … `yp-022-5.jpg` | YP-022 Haldi yellow bridal Pure Paithani | Haldi yellow body, **wine** border | Bangadi Mor (peacock in a bangle ring) | Pankhi | Pure, Available, New, Bridal | Border colour must be wine, not red |
| 12–16 | `yp-031-1.jpg` … `yp-031-5.jpg` | YP-031 Peacock green Semi Paithani | Peacock green | Mor and Kamal (peacock and lotus) | Narali | Semi (power loom), Available, New, Festive | Also the Semi home tile. Reverse shows floats |
| 17–21 | `yp-007-1.jpg` … `yp-007-5.jpg` | YP-007 Wine Pure Paithani with lotus pallu | Deep wine | Kamal (lotus) | Pankhi, gold zari | Pure, Available, Bridal | |
| 22–26 | `yp-045-1.jpg` … `yp-045-5.jpg` | YP-045 Ivory Semi Paithani with parrot pallu | Ivory | Muniya (parrots) | Narali | Semi, Available, Festive | Ivory on ivory: use a slightly darker stone or wood background so the saree's edge shows |
| 27–31 | `yp-052-1.jpg` … `yp-052-5.jpg` | YP-052 Purple Pure Paithani with vine pallu | Purple | Asawalli (flowering vine) | Pankhi | Pure, **Reserved**, Bridal | Keep the bottom-left clear for the Reserved label |
| 32–36 | `yp-018-1.jpg` … `yp-018-5.jpg` | YP-018 Orange Semi Paithani with coin motifs | Orange | Ashrafi (coin-shaped motifs) | Narali | Semi, Available, Festive | |
| 37–41 | `yp-063-1.jpg` … `yp-063-5.jpg` | YP-063 Sky blue Pure Paithani with swan pallu | Sky blue | Hans (swans) | Narali | Pure, Available, New, Festive | |
| 42–46 | `yp-027-1.jpg` … `yp-027-5.jpg` | YP-027 Black Semi Paithani with Popat-Maina pallu | Black | Popat-Maina (parrot and myna) | Pankhi | Semi, **Sold**, Festive | Black saree: use the light ivory background and even light so the motif still reads |
| 47–51 | `yp-071-1.jpg` … `yp-071-5.jpg` | YP-071 Green Pure Paithani with peacock pallu | Morphankhi green (deep peacock-feather green) | Mor (peacock) | Narali | Pure, Available, Bridal + Festive | Keep it clearly different from YP-031's lighter peacock green |

### Story and shop

| # | File | Where it appears | What it shows |
| --- | --- | --- | --- |
| 52 | `public/images/story/loom.jpg` | Home, "From the loom" section; also usable for Our Story's "Loom video to come" box | A weaver's hands at a handloom, a half-woven pallu motif visible, side light. A still is fine until a video exists |
| 53 | `public/images/story/shop.jpg` | Our Story, "The shop" section | Inside the shop: shelves of folded sarees, a counter, warm daylight. No identifiable faces, unless it's a real photo of the real family |
| 54 | `public/images/story/step-1-design.jpg` | Our Story, step 1 Design | A motif drawn on graph paper, thread by thread, pencil beside it |
| 55 | `public/images/story/step-2-yarn.jpg` | Our Story, step 2 Yarn | Dyed silk yarn hanks in saree colours, plus a spool of zari |
| 56 | `public/images/story/step-3-loom.jpg` | Our Story, step 3 Loom | The warp stretched on the loom, before weaving |
| 57 | `public/images/story/step-4-weave.jpg` | Our Story, step 4 Weave | Close-up of a motif being woven by hand, colour by colour |
| 58 | `public/images/story/step-5-finish.jpg` | Our Story, step 5 Finish | A finished saree being checked and folded |
| 59 | `public/images/story/loom-video-still.jpg` | Our Story, below the steps ("Loom video to come") | A wider view of the loom room. Optional: until it exists, this box shows #52 |
| 60–62 | `public/images/brides/bride-1.jpg` … `bride-3.jpg` | Home, "Our brides" | A bride wearing a Paithani saree, waist up or full length, soft daylight. Captioned "Sample photo" while the demo is on |

## If he only makes a few first

1. **4 images that change the first screen:** `hero`, `yp-014-1`, `yp-022-1` and `yp-031-1`. They fill
   the home photo, the three home tiles, the New arrivals row and the top of the Collection.
2. **Next 7:** view 1 (`-1`) of the other seven sarees, so every card in the Collection has a photo.
3. **Then:** `story/loom` (it appears on Home and Our Story) and the three brides, which finish the home page.
4. **Then:** views 2–5 of YP-014, YP-022 and YP-031, so the first saree pages people open have a full gallery.
5. **Last:** the rest of the saree views, the shop photo and the five story steps.
