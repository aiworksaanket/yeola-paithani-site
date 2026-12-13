# Product

<!-- impeccable:product-schema 1 -->

All facts below are taken from BUILD-SPEC.md (Sanket's checked build plan). No separate interview was run, because the spec already answers every question init asks.

## Platform

web

## Stack

Next.js (App Router) with TypeScript and Tailwind CSS, hosted on Vercel at its default `.vercel.app` address. Pinned by the spec.

## Users

Shoppers buying a Paithani saree for a wedding or another one-time occasion, spending about ₹5,000 to ₹30,000. Most arrive on a phone from a paid Meta ad. They want to see the sarees clearly, judge whether the shop and the saree are genuine, shortlist a few, and talk to the shop on WhatsApp.

Secondary: saree shop owners who will buy this template, and who update their catalog from a Google Sheet.

## Product Purpose

A catalog for one Paithani saree shop in Yeola, Maharashtra. There is no cart, checkout or payment. Shoppers browse, shortlist on their own phone, and one button sends the shortlist to the owner's WhatsApp with the message already typed. Success is a WhatsApp enquiry that names the right sarees.

This build is the demo and the first template of a product sold to shop owners.

## Positioning

The shop's own looms and the weave's own vocabulary (Mor, Muniya, Narali, Pankhi, padar; Pure and Semi stated plainly) shown with large, honest photos, and a WhatsApp conversation instead of a checkout.

## Operating Context

Phones on mobile data, arriving from Instagram or Facebook ads, often with family members looking together. Conversations continue on WhatsApp and video calls, or with a visit to the shop.

## Capabilities and Constraints

- Six pages plus ad landing pages: Home, Collection, Saree, Shortlist, Our Story, Visit, `/edit/[occasion]`, and Search.
- Shortlist in `localStorage`; no accounts, login or database.
- Catalog from a published Google Sheet CSV, refreshed every 5 minutes; local sample JSON when no sheet is set.
- `showPrices` switch hides every price, including in messages.
- English only. No pop-ups, countdown timers, viewer counters or percent-off badges.
- Lighthouse mobile Performance 90+, LCP under 2.5 s, CLS under 0.1.

## Brand Commitments

- Calm, honest, expensive. Large photos, lots of space, very little decoration.
- Colours, fonts, ratio and corners pinned in the spec (part 2): Motia ivory, ink, Zari gold, Morphankhi green, wine (Bridal only), stone; Cormorant Garamond and Inter; 4:5 portrait photos; small or no corners; hairlines, no heavy shadows.
- Voice: calm, short, factual. No hype words. Use the weave's own words.

## Evidence on Hand

- Ten sample sarees (all `isSample: true`), sample shop details, sample policy text.
- No real photos on this machine yet; every photo is a labelled placeholder until Sanket adds files to `public/images/`.
- No reviews, customer names, awards, GI status, years in business or certifications. Do not invent any.

## Product Principles

1. Trust before persuasion: state what a saree is (Pure or Semi, zari type) where the price is.
2. The saree carries the colour; the interface stays quiet.
3. Every enquiry names exact sarees, so the owner can answer in one message.
4. An owner can change wording, prices and stock without a developer.
5. Fast on a mid-range phone over 4G.

## Accessibility & Inclusion

WCAG AA contrast on every text and button pair; touch targets at least 44 px; visible focus; alt text on every image; motion off under `prefers-reduced-motion`.
