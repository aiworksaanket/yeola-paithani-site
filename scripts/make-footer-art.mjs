// Draws the band of women in Paithani sarees at the very end of every page: our own flat
// illustration, made here from simple shapes (no outside artwork). Writes public/art/footer-women.svg.
// Run: node scripts/make-footer-art.mjs
import { writeFileSync } from "node:fs";

const W = 1440;
const H = 250;
const skins = ["#c98d6a", "#a8714f", "#8a5a3c", "#d8a27c", "#b67a55", "#9b6446", "#c48a62"];
const hairs = ["#1b1512", "#2a1c16", "#241914", "#33221a"];
// Body colour, border colour (the pallu and edges), blouse.
const sarees = [
  ["#b8336a", "#2f6b4f", "#2f6b4f"], // rani pink, green border
  ["#d9a12b", "#7a1f35", "#7a1f35"], // haldi yellow, wine
  ["#1f5f7a", "#b8336a", "#c9a24e"], // peacock blue, magenta
  ["#5a3a86", "#c9a24e", "#c9a24e"], // purple, gold
  ["#6e9a2f", "#c2416b", "#c2416b"], // parrot green, pink
  ["#d2642a", "#4b2e6e", "#4b2e6e"], // orange, purple
  ["#7a1f35", "#c9a24e", "#d9a12b"], // wine, gold
  ["#2f4c9a", "#d2642a", "#d2642a"], // royal blue, orange
  ["#237a72", "#b8336a", "#e3c27a"], // teal, pink
  ["#a12a4a", "#2f6b4f", "#d9a12b"], // maroon, green
];
const ZARI = "#d6b56a";

let seed = 7;
const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
const pick = (a) => a[Math.floor(rnd() * a.length)];

/** One woman, front facing and cut at the waist. (x, y) is the base of her neck; s is her scale. */
function woman(x, y, s, i) {
  const skin = pick(skins);
  const hair = pick(hairs);
  const [body, border, blouse] = sarees[i % sarees.length];
  const bun = rnd() < 0.6;
  const gajra = bun && rnd() < 0.7;
  const flower = !gajra && rnd() < 0.5;
  const nath = rnd() < 0.45;
  const flip = rnd() < 0.5 ? -1 : 1; // which shoulder the pallu goes over
  const p = [];
  p.push(`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(s * flip).toFixed(3)} ${s.toFixed(3)})">`);
  // Hair behind the head (open hair falls to the shoulders).
  if (!bun) p.push(`<path d="M-25-66c0-22 50-22 50 0l4 70h-58Z" fill="${hair}"/>`);
  // Bun with an optional string of jasmine.
  if (bun) {
    p.push(`<circle cx="0" cy="-92" r="12" fill="${hair}"/>`);
    if (gajra) for (let k = 0; k < 7; k++) {
      const a = Math.PI * (0.15 + (k * 0.7) / 6);
      p.push(`<circle cx="${(Math.cos(a) * 14).toFixed(1)}" cy="${(-92 - Math.sin(a) * 14).toFixed(1)}" r="2.6" fill="#f6efe2"/>`);
    }
  }
  // Neck and necklace.
  p.push(`<path d="M-6.5-40h13v24h-13Z" fill="${skin}"/>`);
  // Face, hair cap with a centre parting, bindi, earrings, nose ring.
  p.push(`<ellipse cx="0" cy="-60" rx="17" ry="21.5" fill="${skin}"/>`);
  p.push(`<path d="M-18.5-60c-1-17 7-26 18.5-26s19.5 9 18.5 26c-4-9-10-14-18.5-15C-8.5-74-14.5-69-18.5-60Z" fill="${hair}"/>`);
  p.push(`<path d="M0-85.5v10" stroke="#c4473a" stroke-width="1.2"/>`);
  p.push(`<circle cx="0" cy="-66" r="2.1" fill="#9b1d32"/>`);
  p.push(`<circle cx="-17" cy="-52" r="2.6" fill="${ZARI}"/><circle cx="17" cy="-52" r="2.6" fill="${ZARI}"/>`);
  if (nath) p.push(`<path d="M4.5-52.5a3.6 3.6 0 1 1-1.2 4.8" fill="none" stroke="${ZARI}" stroke-width="1.3"/>`);
  if (flower) p.push(`<circle cx="15" cy="-80" r="4" fill="#e98a2c"/><circle cx="19" cy="-75" r="3" fill="#f2b43d"/>`);
  // Arms at the sides, short sleeves, then the blouse with rounded shoulders.
  p.push(`<path d="M-49 12c-8 18-11 60-8 110h13c-3-46-1-84 4-100ZM49 12c8 18 11 60 8 110h-13c3-46 1-84-4-100Z" fill="${skin}"/>`);
  p.push(`<path d="M-48 6c-6 10-8 22-8 32l14 1c0-10 1-20 4-28ZM48 6c6 10 8 22 8 32l-14 1c0-10-1-20-4-28Z" fill="${blouse}"/>`);
  p.push(`<path d="M-48 28c0-28 8-44 32-47h32c24 3 32 19 32 47v188h-96Z" fill="${blouse}"/>`);
  p.push(`<path d="M-12-20 0-4l12-16Z" fill="${skin}"/>`);
  p.push(`<path d="M-11-19c4 7 18 7 22 0" fill="none" stroke="${ZARI}" stroke-width="2"/>`);
  // Saree body from the waist.
  p.push(`<path d="M-52 46c30-8 74-8 104 0l6 170h-116Z" fill="${body}"/>`);
  // Pallu: across the chest and over one shoulder, then hanging down the side; zari at its edges.
  p.push(`<path d="M18-20 46-12-12 118-50 96Z" fill="${body}"/>`);
  p.push(`<path d="M30-16 46-12-12 118-26 112Z" fill="${border}"/>`);
  p.push(`<path d="M30-16-26 112" stroke="${ZARI}" stroke-width="2.2"/><path d="M46-12-12 118" stroke="${ZARI}" stroke-width="1.4"/>`);
  p.push(`<path d="M34-17c14 2 22 14 24 34l3 199h-24Z" fill="${border}"/><path d="M39-15c2 40 1 140 0 231" fill="none" stroke="${ZARI}" stroke-width="1.6"/>`);
  // A row of small zari buttis on the body.
  for (let k = 0; k < 3; k++) p.push(`<path d="M${-34 + k * 20} 78l3 4-3 4-3-4Z" fill="${ZARI}" opacity=".85"/>`);
  p.push(`</g>`);
  return p.join("");
}

const back = [];
const front = [];
const step = 96;
for (let k = 0; k * step < W + step; k++) {
  back.push(woman(k * step + 48, 112 + rnd() * 14, 0.78 + rnd() * 0.06, k + 3));
}
for (let k = 0; k * step < W + step; k++) {
  front.push(woman(k * step + 4 + rnd() * 10, 140 + rnd() * 16, 0.9 + rnd() * 0.08, k));
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" preserveAspectRatio="xMidYMax slice">
<g opacity=".92">${back.join("")}</g>${front.join("")}</svg>`;
writeFileSync(new URL("../public/art/footer-women.svg", import.meta.url), svg);
console.log(`public/art/footer-women.svg: ${(svg.length / 1024).toFixed(1)} KB`);
