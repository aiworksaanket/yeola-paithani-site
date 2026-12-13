// One-time move of the shop into Supabase: the shop's details (content/site.ts), its owners
// (ADMIN_EMAILS), the sarees (data/sarees.sample.json) and their photos (public/images/sarees).
//
//   node --env-file=.env.local scripts/db-seed.mjs
//
// Needs in .env.local: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY)
// and ADMIN_EMAILS (comma-separated emails allowed into /admin). Run supabase/schema.sql first.
//
// Safe to run again: it adds what is missing and never overwrites a saree or shop detail that was
// already there, so changes made in /admin are kept. Photos are re-uploaded only if missing.
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "");
const secret = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const slug = process.env.NEXT_PUBLIC_SHOP_SLUG || "yeola";
const admins = (process.env.ADMIN_EMAILS ?? "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);
const BUCKET = "saree-photos";

function stop(message) {
  console.error(`\nStopped: ${message}\n`);
  process.exit(1);
}
if (!url) stop("NEXT_PUBLIC_SUPABASE_URL is empty in .env.local.");
if (!secret) stop("SUPABASE_SECRET_KEY is empty in .env.local (Supabase > Project Settings > API Keys > Secret keys).");
if (!admins.length) stop("ADMIN_EMAILS is empty in .env.local: add the email(s) that may sign in to /admin.");

const db = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
const root = process.cwd();

// 1. The shop -------------------------------------------------------------------------------------
const { site } = await import(path.join(root, "content/site.ts"));
const digits = (v) => String(v ?? "").replace(/\D/g, "").replace(/^0+/, "");
const shopRow = {
  slug,
  name: site.shopName,
  whatsapp_number: digits(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER) || site.whatsappNumber,
  phone: "",
  address: site.address,
  hours: site.hours,
  hours_table: site.hoursTable,
  map_url: site.mapUrl,
  google_reviews_url: site.googleReviewsUrl,
  instagram_url: site.instagramUrl,
  show_prices: site.showPrices,
  hide_from_search: site.isDemo,
  code_prefix: "YP",
};
{
  const { error } = await db.from("shops").upsert(shopRow, { onConflict: "slug", ignoreDuplicates: true });
  if (error) stop(`could not add the shop: ${error.message}. Did you run supabase/schema.sql?`);
}
const { data: shop, error: shopError } = await db.from("shops").select("id, name").eq("slug", slug).single();
if (shopError) stop(`could not read the shop back: ${shopError.message}`);
console.log(`Shop: ${shop.name} (${slug})`);

// 2. Who may sign in ------------------------------------------------------------------------------
{
  const rows = admins.map((email) => ({ shop_id: shop.id, email, role: "owner" }));
  const { error } = await db.from("members").upsert(rows, { onConflict: "shop_id,email", ignoreDuplicates: true });
  if (error) stop(`could not add the owners: ${error.message}`);
  // A sign-in account for each owner, so the email link works the first time (new sign-ups stay off).
  for (const email of admins) {
    const { error: userError } = await db.auth.admin.createUser({ email, email_confirm: true });
    if (userError && !/already|exists|registered/i.test(userError.message)) stop(`could not add the sign-in for an owner: ${userError.message}`);
  }
  console.log(`Owners allowed into /admin: ${admins.length}`);
}

// 3. Photos and sarees ----------------------------------------------------------------------------
const sarees = JSON.parse(fs.readFileSync(path.join(root, "data/sarees.sample.json"), "utf8"));
const { data: existing } = await db.from("sarees").select("code").eq("shop_id", shop.id);
const have = new Set((existing ?? []).map((r) => r.code));

let uploaded = 0;
let added = 0;
for (const [i, s] of sarees.entries()) {
  const photoPaths = [];
  for (const local of s.photos) {
    const file = path.join(root, "public", local);
    if (!fs.existsSync(file)) {
      console.warn(`  ${s.code}: no file ${local}, skipped`);
      continue;
    }
    const key = `${shop.id}/${s.slug}/${path.basename(local)}`;
    const { error } = await db.storage.from(BUCKET).upload(key, fs.readFileSync(file), {
      contentType: "image/jpeg",
      cacheControl: "31536000",
      upsert: false,
    });
    if (error && !/exists|duplicate/i.test(error.message)) stop(`could not upload ${local}: ${error.message}`);
    if (!error) uploaded++;
    photoPaths.push(key);
  }
  if (have.has(s.code)) continue;
  const { error } = await db.from("sarees").insert({
    shop_id: shop.id,
    code: s.code,
    name: s.name,
    type: s.type,
    colour: s.colour,
    motif: s.motif,
    border: s.border,
    price: s.price,
    status: s.status,
    photos: photoPaths,
    video: s.video ?? null,
    occasions: s.occasions,
    is_new: s.isNew,
    silk_mark: s.silkMark,
    description: s.description,
    fabric: s.fabric,
    zari: s.zari,
    length: s.length,
    blouse_piece: s.blousePiece,
    hidden: false,
    sort_order: (i + 1) * 10,
  });
  if (error) stop(`could not add ${s.code}: ${error.message}`);
  added++;
}
console.log(`Photos uploaded: ${uploaded}. Sarees added: ${added} (${have.size} were already there).`);
console.log("Done. Restart the site so it reads from Supabase.");
