/**
 * Supabase settings from the environment. Everything still works without them: the site then
 * reads data/sarees.sample.json and content/site.ts, and /admin says the database isn't set up.
 */
export const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "");
/** The publishable key (new projects) or the legacy anon key. Safe in the browser: RLS guards the data. */
export const supabasePublicKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
/** Which shop this site shows. One shop for now; the tables are ready for more. */
export const shopSlug = process.env.NEXT_PUBLIC_SHOP_SLUG || "yeola";

export const PHOTO_BUCKET = "saree-photos";

export function supabaseConfigured(): boolean {
  return Boolean(supabaseUrl && supabasePublicKey);
}

/** Public address of a photo stored in Supabase Storage. Paths starting with "/" are files in public/. */
export function photoUrl(pathOrUrl: string): string {
  if (!pathOrUrl || pathOrUrl.startsWith("/") || /^https?:\/\//.test(pathOrUrl)) return pathOrUrl;
  return `${supabaseUrl}/storage/v1/object/public/${PHOTO_BUCKET}/${pathOrUrl}`;
}
