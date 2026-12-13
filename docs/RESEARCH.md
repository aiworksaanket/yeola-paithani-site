# Research notes

Looked at on 13 Dec 2026, before any code was written. Ideas only: no text, images, logos or code were taken from these sites. Where an idea clashes with the brand tokens or rules in BUILD-SPEC.md, the spec wins.

## What was looked at

| Site | What we could see | How |
|---|---|---|
| Taneira (taneira.com) | Paithani search results and a saree page, at phone size | Rendered in a browser |
| Ekaya (ekaya.in) | Home page and one saree page | Page text only |
| Kankatala (kankatala.com) | Home page | Page text only (listing and product pages were rate-limited) |
| Raw Mango (rawmango.com) | Home page | Page text only |
| Sabyasachi (sabyasachi.com) | Home and womenswear pages | Page text only |
| Toteme (toteme.com) | Home page and a 404 page, at phone size | Page text, then rendered |
| Aesop (aesop.com) | Nothing; the site refused the request | |
| A Paithani-specific shop | None found; the domain tried is parked | |

"Page text only" means layout and image ratios were not seen, only the structure of the markup.

## Ideas we adopted

1. **Ask for help next to the decision, not only in the footer.** Ekaya places a WhatsApp help block right under the product description. We put "Ask on WhatsApp" in the fixed bottom bar of every saree page, plus "Book a video call" right under the price.
2. **Video call and store visit treated as a main way to buy.** Kankatala and Ekaya both offer video-call shopping and appointments prominently. We give "Book a video call" its own button on the saree page and the Visit page, with its own WhatsApp message.
3. **Weave type stated right next to the name.** Taneira's saree page puts the full fabric and weave in the title line. We show the Pure or Semi label beside the name on every card and saree page, and explain the difference on Our Story.
4. **Craft as a way in, not just a footnote.** Raw Mango has craft pages in its main navigation. We link "How to tell a handwoven Paithani" from every saree page to a guide on Our Story.
5. **Price bands as a filter.** Kankatala lets shoppers browse by price band. We use the four bands in the spec as one of the four filters.
6. **Live count and one reset in the filter area.** Toteme shows the number of items next to its filter action. We show "10 sarees" under the filters and a single "Clear filters" link.
7. **Filters that don't reload the page.** Raw Mango warns that choosing a filter reloads the whole page. Ours update instantly and keep the filters in the URL so a filtered view can be linked from an ad.
8. **Folded details in a fixed, predictable order.** Ekaya and Taneira both fold care, delivery and returns under the description. We use four folded sections (Care, Delivery, How payment works, Exchanges), closed by default, and keep their wording consistent with each other. Ekaya's delivery times contradicted each other, which is the mistake to avoid.
9. **Large photos, one per row on phones.** Taneira's listing uses two small columns with long uppercase names cut short. We default to one large 4:5 photo per row on phones, with a toggle to two, and let names wrap instead of cutting them off.
10. **Store details grouped in one calm place.** Toteme and Raw Mango group help and store details together. Our Visit page and footer keep address, hours, WhatsApp and the video call in one place.

## Things we saw and chose not to do

- Percent-off and crossed-out prices, "Only 5 left" and rotating offer bars (Taneira). The spec bans discount badges and urgency.
- Cookie walls that cover the whole phone screen (Taneira, Toteme). Our site has no banner unless the Meta Pixel ever needs one.
- Mega-menus with 60+ links (Ekaya, Kankatala). Our phones get a four-item tab bar.
- Heritage numbers such as "130 years" or "10,000 artisans" (Ekaya, Kankatala). Strong signals, but the demo must not invent years, counts or certifications. A real shop can add true figures later.
- Lookbook home pages with full-screen video and no prices (Sabyasachi). Beautiful, but our visitors come from ads and need to see sarees and prices quickly.
- Country and currency prompts on arrival (Toteme). This shop sells in rupees in India.
