# Owner guide

How to keep the catalog up to date. You only need the Google Sheet and a place to upload photos.
Changes show on the site within about 5 minutes.

## Add a saree

1. Open the catalog sheet and add a new row at the bottom.
2. Fill in at least these columns:
   - **code**: a new code, e.g. `YP-080`. Never reuse an old code.
   - **name**: e.g. `Orange Pure Paithani with parrot pallu`
   - **type**: `Pure` (handwoven) or `Semi` (power loom)
   - **price**: the number only, e.g. `16500`
   - **status**: `Available`
3. Fill in the rest if you can: colour, motif, border, occasions (e.g. `Bridal, Festive`),
   description, fabric, zari, length, blouse piece.
4. Write `yes` in **new** to show it under New arrivals on the home page.
5. Write `yes` in **silk_mark** only if the saree has a Silk Mark label. Otherwise write `no`.

If a required column is empty or wrong, the site leaves that row out and shows everything else.
Check the row if a saree does not appear after 5 minutes.

## Change a price

Change the number in the **price** column. Numbers only: `18500`, not `18,500 rupees`.

## Mark a saree Reserved or Sold

Change **status** to `Reserved` or `Sold`.

- **Reserved**: it stays on the site with a "Reserved" label, and shoppers can still ask about it.
- **Sold**: it moves to the end of the collection with a "Sold" label. Shoppers can't add it to
  their shortlist, but they can ask for a similar saree on WhatsApp.

To take a saree off the site completely, delete its row.

## Add photos

1. Take up to five photos of each saree, in portrait shape:
   1. the full drape
   2. the pallu
   3. the border
   4. the reverse of the pallu
   5. the saree folded
2. Name them with the saree code in small letters and the number:
   `yp-080-1.jpg`, `yp-080-2.jpg`, and so on. A short video is `yp-080.mp4`.
3. Send them to whoever manages the website, to go in the `public/images/sarees` folder.
4. In the sheet, list the photo names in **photos**, separated by commas:
   `yp-080-1.jpg, yp-080-2.jpg, yp-080-3.jpg`. Put the video name in **video**.

Until a photo is added, the site shows a plain "Photo to come" box in its place.

## Add drape videos

The "See it drape" row on the home page and the Videos page (`/watch`) show short tall videos.
For now each one is made from the saree's first three photos. To use real videos:

1. Film each saree on a phone held upright (tall, not sideways): the drape, then the pallu, then
   the border. Aim for 8 to 15 seconds; anything longer is cut at 15 seconds. Sound is removed.
2. Name each file with the saree code: `yp-014.mp4` (a `.mov` from an iPhone is fine too).
3. Send them to whoever manages the website. They save them in the `videos-inbox` folder and run:

   ```
   npm run videos
   ```

   This makes the three files the site needs in `public/videos/` (a still, a small version for the
   row and a sharper one for full screen), each kept small so the page stays fast. A real video
   replaces the placeholder for that saree.
4. Which videos show, and in what order, is the list in `content/videos.json`:

   ```json
   { "order": ["YP-014", "YP-022", "YP-007"] }
   ```

   Add or move codes there. `npm run videos` reminds you of any code that has a video but isn't in
   the list.

A saree marked **Sold** in the sheet drops out of the videos by itself. A saree whose video files
are missing is also left out, so a broken video never shows.

To remake the placeholder videos (for example after new photos): `npm run videos:placeholders -- --force`.

## Customer photos

Only use a customer's photo if the customer has said yes to it being on the website. Keep that message.

## Shop details

The address, hours, WhatsApp number and map, reviews and Instagram links are changed by whoever
manages the website. Send them the new details.
