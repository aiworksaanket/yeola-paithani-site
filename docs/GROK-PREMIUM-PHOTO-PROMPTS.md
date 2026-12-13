# Grok prompts: premium styled photos for the Paithani demo site

Made 13 Dec 2026, after studying Gehen's Kusum Tussar product page, its Home banners and its Banarasi collection grid. These prompts copy Gehen's way of shooting, not its scenes, sets or models. Everything is set in our own Yeola and Maharashtrian world.

## What makes Gehen's photos look premium

- **A real room for every saree, never a plain backdrop.** Each saree gets its own small set: a panelled wall with an antique side table, a sage-green wall with an arch, a sunlit room with a potted palm, a carved wooden screen. The wall colour is picked to flatter that saree.
- **Soft window daylight from one side**, with gentle light streaks and shadows on the wall and floor. Warm, slightly muted, film-like colour. No flash, no glossy studio look.
- **Full length, head to toe, with air around the model.** The whole saree, pallu and pleats show, and the model fills about two thirds of the frame height.
- **Candid joy instead of stiff posing.** Laughing, looking away, a hand at the chest, holding a few flowers. On one product page the same set is shot five times with different expressions.
- **A few props that echo the saree:** a vase of fresh flowers, an antique chair, a jute rug, a plant. Never clutter.
- **Home banners are stories:** a festive evening with string lights and sweets, a seated model throwing marigold petals in a teak-panelled room with garden windows, a warm studio portrait in a deep red saree. The model sits on one side and the other side stays calm for text.
- **One weak spot to avoid:** in Gehen's grid the cards crop the top of the head. Our prompts leave clear space above the head so this never happens.

## How to use this file in Cursor

Paste this into Grok in Cursor, with the yeola-paithani-site project open:

```
Read docs/GROK-PREMIUM-PHOTO-PROMPTS.md (I saved a copy there). Make the photos it lists, one at a time.
For each photo, build the image prompt as: STYLE BLOCK + the saree card (for saree photos) + the set card + the shot prompt, exactly as written in the file. Add nothing else.
Save each photo into photos-inbox/ under the file name the file gives, then run "npm run photos".
For the Home slider photos, first check the hero slider code for the exact file names it loads, and use those names.
Before saving any photo, check it: full head and hair in frame with space above the head, no text, logos or watermarks, hands with five fingers, the right saree colour and pallu motif. Make it again if any check fails.
Don't change any code, don't commit and don't deploy. When you're done, list which photos you made and any that failed.
```

Save a copy of this file as `docs/GROK-PREMIUM-PHOTO-PROMPTS.md` in the project first.

If Grok doesn't offer 4:5, make the photo 2:3 portrait with extra space at the top and bottom, and `npm run photos` will crop it to 4:5. For 16:7 make 16:9 and keep the top and bottom 10% plain.

---

## 1. STYLE BLOCK (goes in front of every prompt)

```
Editorial fashion photograph for a premium handloom Paithani saree house from Yeola, Maharashtra. Photorealistic, shot on a full-frame camera with an 85mm lens at f/2.8, natural soft window daylight from the left, gentle light streaks and soft shadows on the wall and floor, warm and slightly muted film-like colour, true-to-life saree colour, real silk sheen, gold zari that looks woven into the fabric, not printed. Calm, uncluttered set with one or two props only. Model: a Maharashtrian Indian woman in her late 20s, natural skin texture, warm brown skin, dark hair in a low bun with a small mogra gajra, small gold jhumka earrings, a thin gold chain, green glass bangles mixed with thin gold bangles, a small chandrakor bindi, saree in the nivi drape with neat pleats and the pallu over the left shoulder, a matching contrast blouse. Candid, relaxed, joyful expression, as if mid-laugh or mid-conversation, not a stiff pose. Correct anatomy, five fingers on each hand, both earrings matching. No text, no letters, no logos, no watermarks, no borders or frames, no filters, no AI glow, no plastic skin.
```

## 2. FRAMING RULES (add the line that fits the shot)

- **Full-length portrait (4:5):** `Vertical 4:5. Full body from the top of the head to the feet. The whole head and hair are inside the frame, with clear empty space above the head of about one tenth of the frame height. Feet and the saree hem visible, small space below the feet. Model centred, filling about two thirds of the frame height. Keep the top-right and bottom-left corners plain, with nothing important in them.`
- **Back or side portrait (4:5):** same as above, plus `head turned back over the shoulder towards the camera, the full face and head clearly in the frame.`
- **Detail shot (4:5 or 16:9):** `No person and no face in the frame. Only fabric, hands are not shown.`
- **Home banner, phone (4:5):** `Vertical 4:5. The model's full head and face sit in the upper-middle of the frame with space above the head. The bottom third of the frame is calm floor or fabric with no busy detail, for a title to sit on.`
- **Home banner, desktop (16:9, cropped to 16:7):** `Wide 16:9. The model stands or sits in the left third, full head and face well inside the frame, nothing important in the top or bottom 10%. The right half is a calm wall with soft light, for a title to sit on.`
- **Video poster (9:16):** `Vertical 9:16. Subject centred in the middle 70% of the frame height, nothing important in the top 15% or bottom 20%.`

## 3. SAREE CARDS (one per saree, keep identical across its 5 photos)

- **YP-014:** `A rani pink Pure Paithani silk saree with a gold zari Narali (coconut-shaped) border and a rich gold zari pallu woven with Mor (peacock) motifs in green and pink silk; small gold motifs scattered on the body.`
- **YP-022:** `A haldi yellow Pure Paithani silk bridal saree with a deep wine Pankhi (feather-pattern) zari border and a heavy gold zari pallu with Bangadi Mor (peacocks inside bangle-shaped roundels) in green, pink and wine silk.`
- **YP-031:** `A peacock green Semi Paithani silk saree with a gold Narali border and a pallu with peacock and lotus (Mor and Kamal) motifs in pink and orange on gold.`
- **YP-007:** `A deep wine Pure Paithani silk saree with a gold Pankhi border and a gold zari pallu woven with large lotus (Kamal) motifs in pink and green silk.`
- **YP-045:** `An ivory Semi Paithani silk saree with a gold Narali border and a pallu with green parrot (Muniya) motifs on gold.`
- **YP-052:** `A royal purple Pure Paithani silk saree with a gold Pankhi border and a gold zari pallu covered in a flowering vine (Asawalli) pattern in pink, green and orange silk.`
- **YP-018:** `An orange Semi Paithani silk saree with a gold Narali border, small gold coin (Ashrafi) motifs all over the body and a gold pallu with rows of coin motifs.`
- **YP-063:** `A sky blue Pure Paithani silk saree with a gold Narali border and a gold zari pallu woven with white and pink swan (Hans) motifs.`
- **YP-027:** `A black Semi Paithani silk saree with a gold Pankhi border and a gold pallu with pairs of parrot and myna birds (Popat-Maina) in green and pink.`
- **YP-071:** `A Morphankhi (peacock-feather) green Pure Paithani silk saree, green with a blue shimmer, a gold Narali border and a gold zari pallu with large peacock (Mor) motifs.`

## 4. SET CARDS (one room per saree, all in a Yeola heritage home)

Each set is ours. The wall colour is chosen to flatter the saree.

- **YP-014 (rani pink):** `Set: a pale sandstone-beige lime-plaster wall with a shallow arched niche holding a brass lamp, a dark carved teak bench, a brass pot of white tuberose on the floor, warm terracotta tile floor.`
- **YP-022 (haldi yellow):** `Set: an old Maharashtrian wada doorway with a carved dark teak door frame and a fresh mango-leaf and marigold toran above it, lime-washed off-white walls, a low brass urli with floating marigold petals on the stone floor.`
- **YP-031 (peacock green):** `Set: a warm ivory wall with soft window-shadow stripes, a cane-backed teak armchair, a tall brass lamp (samai), a small potted tulsi plant.`
- **YP-007 (wine):** `Set: a soft blush-sand plaster wall, a carved dark wooden jharokha window letting in light, a low wooden chowrang (stool) with a brass plate of rose petals.`
- **YP-045 (ivory):** `Set: a deep indigo-grey lime-plaster wall with a small wooden window ledge holding two brass lotas, a striped handwoven cotton durrie on a stone floor, a clay pot of green banana leaves. (The darker wall makes the ivory saree stand out.)`
- **YP-052 (purple):** `Set: a warm cream wall with a dark teak pillar of a wada verandah, a brass hanging lamp, a tall clay vase of white champa flowers.`
- **YP-018 (orange):** `Set: a muted sage-grey wall with strong low sun streaks, a dark teak swing (jhopala) with brass chains at one side, terracotta floor.`
- **YP-063 (sky blue):** `Set: a soft white lime-plaster wall beside a tall window with old green wooden shutters, a brass water pot (handa) on a wooden stand, a small bunch of white mogra.`
- **YP-027 (black):** `Set: a light warm-white wall, a bright sunlit corner with a sheer white cotton curtain, a low carved teak chowrang holding a brass urli of white lotus flowers. (The light set keeps the black saree from going muddy.)`
- **YP-071 (Morphankhi green):** `Set: a warm terracotta-peach plaster wall, a carved teak side table with a brass diya stand, a potted areca palm.`

## 5. THE FIVE SAREE PHOTOS (file `yp-XXX-1.jpg` to `yp-XXX-5.jpg`)

Build each as: STYLE BLOCK + saree card + set card + one shot below.

**View 1, full drape (`yp-XXX-1.jpg`), 4:5**
```
The model stands in the set wearing the saree, laughing softly and looking just past the camera, one hand lightly touching the pallu at her shoulder, the pallu falling open in front so its motifs show fully. Vertical 4:5. Full body from the top of the head to the feet. The whole head and hair are inside the frame, with clear empty space above the head of about one tenth of the frame height. Feet and the saree hem visible, small space below the feet. Model centred, filling about two thirds of the frame height. Keep the top-right and bottom-left corners plain, with nothing important in them.
```

**View 2, pallu (`yp-XXX-2.jpg`), 4:5**
```
The pallu of the saree is spread open and draped over the carved teak furniture of the set, catching the window light, so its full woven motif fills the centre of the frame. Close, angled from slightly above, shallow depth of field with the set softly blurred behind. Vertical 4:5. No person and no face in the frame. Only fabric, hands are not shown. Keep the top-right and bottom-left corners plain.
```

**View 3, border and zari (`yp-XXX-3.jpg`), 4:5**
```
Macro close-up of the saree's zari border running diagonally across the frame, the gold threads and the silk weave sharp and clearly visible, light grazing across the zari so it glows softly. Background is the set's floor or wall, very soft. Vertical 4:5. No person and no face in the frame. Only fabric, hands are not shown. Keep the top-right and bottom-left corners plain.
```

**View 4, back and side (`yp-XXX-4.jpg`), 4:5**
```
The model stands with her back three-quarters to the camera, showing how the pallu falls down her back and the pleats at the side, her head turned back over her shoulder with a warm smile. Vertical 4:5. Full body from the top of the head to the feet. The whole head and hair are inside the frame, with clear empty space above the head of about one tenth of the frame height. The full face and head clearly in the frame. Feet and the saree hem visible. Keep the top-right and bottom-left corners plain.
```
(The site calls view 4 "reverse side". For a close-up of the motif's reverse weave instead, use: `The pallu folded back so the reverse side of one motif faces the camera; for a Pure saree the reverse looks almost the same as the front, for a Semi saree loose thread floats show at the back. Close-up, vertical 4:5, no person in the frame.`)

**View 5, fold (`yp-XXX-5.jpg`), 4:5**
```
The saree neatly folded in a soft stack on a low teak chowrang, the pallu corner and border turned up on top to show the zari, a small brass bowl of fresh flowers beside it, in the set's window light. Shot from a gentle three-quarter angle above. Vertical 4:5. No person and no face in the frame. Keep the top-right and bottom-left corners plain.
```

### One fully built example (YP-014, view 1), to check the result

```
[STYLE BLOCK] A rani pink Pure Paithani silk saree with a gold zari Narali (coconut-shaped) border and a rich gold zari pallu woven with Mor (peacock) motifs in green and pink silk; small gold motifs scattered on the body. Set: a pale sandstone-beige lime-plaster wall with a shallow arched niche holding a brass lamp, a dark carved teak bench, a brass pot of white tuberose on the floor, warm terracotta tile floor. The model stands in the set wearing the saree, laughing softly and looking just past the camera, one hand lightly touching the pallu at her shoulder, the pallu falling open in front so its motifs show fully. Vertical 4:5. Full body from the top of the head to the feet. The whole head and hair are inside the frame, with clear empty space above the head of about one tenth of the frame height. Feet and the saree hem visible, small space below the feet. Model centred, filling about two thirds of the frame height. Keep the top-right and bottom-left corners plain, with nothing important in them.
```

---

## 6. HOME SLIDER (3 slides, each in a phone 4:5 and a desktop 16:9 version)

Use STYLE BLOCK first. Phone file `hero-N-mobile.jpg`, desktop file `hero-N-desktop.jpg`, unless the slider code uses other names.

**Slide 1, "Handwoven in Yeola" (saree YP-071)**
```
[STYLE BLOCK] [YP-071 saree card] Morning in the open courtyard (chowk) of an old Yeola wada: dark teak pillars, lime-washed walls, a stone tulsi vrindavan with a small brass diya, soft early sun falling across the courtyard. The model sits sideways on the low stone step of the tulsi vrindavan, laughing as she lifts the pallu to look at its peacock motif, the pallu spread across her lap and the steps so the motif shows. [Phone 4:5 framing rule] or [Desktop 16:9 framing rule]
```

**Slide 2, "The bridal edit" (saree YP-022)**
```
[STYLE BLOCK] [YP-022 saree card] A Maharashtrian bride on her wedding morning. She wears a gold nath (Maharashtrian nose ring) and a traditional gold thushi necklace, green glass bangles stacked with gold patlya, fresh mogra in her bun, mundavalya pearl strings tied across her forehead. She stands in a carved teak wada doorway hung with a mango-leaf and marigold toran, glancing back with a shy, happy smile, marigold petals scattered on the stone threshold, warm morning light. [Phone 4:5 framing rule] or [Desktop 16:9 framing rule]
```

**Slide 3, "Pure or Semi? Learn the difference" (saree YP-014)**
```
[STYLE BLOCK] [YP-014 saree card] A sunlit handloom workshop in Yeola with a large traditional wooden pit loom, warp threads in pink and gold catching the window light, spools of silk and gold zari on a wooden shelf. The model stands beside the loom wearing the finished saree, smiling as she holds the woven pallu up next to the half-woven pallu still on the loom, so the same peacock motif shows on both. [Phone 4:5 framing rule] or [Desktop 16:9 framing rule]
```

---

## 7. HOME TILES AND MOTIF PHOTOS

**"Find your Paithani" tiles, 3:4 vertical (file names as the code uses them)**
- Pure: `[STYLE BLOCK] [YP-052 saree card] [YP-052 set card] The model stands calmly, smiling with her eyes down at the pallu she holds open in both hands. Vertical 3:4. Full head and hair inside the frame with space above the head, framed from head to knees. The bottom fifth of the frame is calm saree fabric, for a label.`
- Semi: `[STYLE BLOCK] [YP-031 saree card] [YP-031 set card] The model sits on the cane-backed armchair, laughing and looking to the side, the pallu across her lap. Vertical 3:4. Full head and hair inside the frame with space above the head, framed from head to knees. The bottom fifth of the frame is calm saree fabric, for a label.`
- Bridal: `[STYLE BLOCK] [YP-007 saree card] [YP-007 set card] Bridal styling: gold nath, thushi necklace, mundavalya, mogra in the bun. The model stands by the jharokha window, a gentle smile, the pallu drawn over her head like a bride. Vertical 3:4. Full head and hair inside the frame with space above the head, framed from head to knees. The bottom fifth of the frame is calm saree fabric, for a label.`

**"Read the pallu" motif tiles, 16:9 wide, no person**
```
[STYLE BLOCK] Close-up of the gold zari pallu of a Paithani silk saree showing one large [MOTIF] motif woven in coloured silk on gold, the motif sharp in the centre of the frame, the fabric gently folded at the edges, soft side light grazing the zari. Wide 16:9. No person and no face in the frame. The bottom-left quarter is a little darker and plain, for the motif's name.
```
Replace [MOTIF] with one of: `Mor (peacock) in green and pink` (use YP-014 colours), `Kamal (lotus) in pink and green` (YP-007), `Muniya (parrot) in green` (YP-045), `Asawalli (flowering vine) in pink, green and orange` (YP-052), `Hans (swan) in white and pink` (YP-063), `Bangadi Mor (peacocks in bangle-shaped roundels)` (YP-022), `Popat-Maina (a parrot and a myna facing each other)` (YP-027).

**"Look of the week", 4:5**
```
[STYLE BLOCK] [YP-063 saree card] [YP-063 set card] The model leans lightly against the open green shutter, laughing at something off camera, a small brass handa at her side, the pallu falling free so its swan motif shows. Vertical 4:5. Full body from the top of the head to the feet, the whole head and hair inside the frame with clear space above the head. Leave one clear patch of saree on the pallu and one on the pleats, where tappable dots will sit.
```

## 8. OCCASION SCENES (for the bridal edit, festive edit and ads), 4:5

**Wedding, haldi day (YP-022)**
```
[STYLE BLOCK] [YP-022 saree card] A Maharashtrian haldi ceremony in a wada courtyard decorated with marigold strings and banana leaves, brass plates of turmeric paste and flowers on a low wooden seat. The bride sits on the wooden seat laughing as two women, seen only from the back and side, lean in with turmeric, her face clearly lit and fully in frame. Vertical 4:5. The bride's full head and face inside the frame with space above her head, framed from head to knees.
```

**Wedding, ready to leave (YP-052)**
```
[STYLE BLOCK] [YP-052 saree card] Bridal styling: gold nath, thushi necklace, mundavalya, mogra in the bun, green bangles. Evening, a carved teak verandah lit by many small brass diyas and a few warm string lights, the bride walking towards the camera holding the pallu, smiling. Vertical 4:5. Full body from the top of the head to the feet, the whole head and hair inside the frame with clear space above the head.
```

**Festive, Gudi Padwa morning (YP-014)**
```
[STYLE BLOCK] [YP-014 saree card] Gudi Padwa morning at the entrance of a Yeola home: a gudi (a bamboo pole with a bright silk cloth, neem leaves, sugar garland and an upturned brass pot) tied at the window, a fresh rangoli of white and coloured powder on the floor. The model kneels beside the rangoli, adding the last dots, looking up and laughing. Vertical 4:5. Full head and hair inside the frame with space above the head, full figure visible.
```

**Festive, Makar Sankranti haldi-kunku (YP-027)**
```
[STYLE BLOCK] [YP-027 saree card] Makar Sankranti haldi-kunku at home: the model wears white halwa (sugar-bead) jewellery, a necklace, earrings and a small crown, sitting on a low seat holding a brass plate with haldi, kunku and tilgul sweets, a warm white wall behind with soft window light. She is laughing, looking at someone off camera. Vertical 4:5. Full head and the halwa crown fully inside the frame with space above, framed from head to knees.
```

**Festive, Diwali evening (YP-018)**
```
[STYLE BLOCK] [YP-018 saree card] Diwali evening in a wada verandah: rows of clay diyas on the stone ledge, a hanging brass lamp, an akashkandil (paper lantern) glowing softly in the background, warm low light with deep shadows. The model is lighting a diya, her face lit warmly from below and the side, smiling. Vertical 4:5. Full head and hair inside the frame with space above the head, framed from head to knees. Keep the face sharp and well exposed.
```

## 9. VIDEO POSTERS (`yp-XXX-poster`), 9:16

These match the "See it drape" spec: the clip itself shows no face, so the poster shows the saree only. Use the same image as the start frame for Grok image-to-video.

```
[STYLE BLOCK] [saree card] [set card] The saree hangs in a long, soft cascade from a dark teak swing or carved wooden stand in the set, the pallu open at the front so the motif is the hero, a light breeze lifting one edge of the pallu, window light glowing through the silk. Vertical 9:16. Subject centred in the middle 70% of the frame height, nothing important in the top 15% or bottom 20%. No person and no face in the frame.
```
For Grok image-to-video from this poster: `Vertical 9:16, 6 to 8 seconds, slow upward camera move along the pallu, the silk moving gently in a breeze, soft daylight, no people, no faces, no hands, no text or logos.`

If you'd rather have the model in the poster, use the View 1 prompt with the 9:16 framing rule instead, and keep the full head inside the middle 70%.

---

## Quick checks before keeping a photo

1. The full head and hair are in the frame with space above. Never cut at the forehead or chin.
2. The saree colour, border and pallu motif match its card, and all 5 photos of one saree look like the same saree.
3. Hands have five fingers, both earrings match, the drape and pleats look real.
4. No text, logos, watermarks or frames anywhere.
5. The top-right and bottom-left corners of 4:5 saree photos are plain (the heart button and the status label sit there).
