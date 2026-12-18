"use server";

/**
 * Everything the panel changes. Each action checks who is signed in (requireAdmin), and the
 * database's own rules check again that they belong to this shop. Saves refresh the public
 * pages at once with updateTag, so the owner sees "Saved, live now" and it is true.
 */
import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { CATALOG_TAG } from "@/lib/catalog";
import { nextCode, tidyOccasions, type SareeRow } from "@/lib/db";
import { SHOP_TAG } from "@/lib/shop";
import { isPhoneNumber, phoneNumber } from "@/lib/shopDetails";
import { PHOTO_BUCKET } from "@/lib/supabase/config";
import { serverClient } from "@/lib/supabase/server";
import type { SareeStatus, SareeType } from "@/lib/types";

export type ActionResult = { ok: true; message?: string; code?: string } | { ok: false; error: string };

async function origin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (/^(localhost|127\.|192\.168\.|10\.)/.test(host) ? "http" : "https");
  return `${proto}://${host}`;
}

function friendlyAuthError(message: string): string {
  if (/rate|too many|security purposes/i.test(message)) return "too-many";
  if (/expired|invalid|otp/i.test(message)) return "expired";
  return "failed";
}

// Sign in ------------------------------------------------------------------------------------------

export async function signInWithPassword(email: string, password: string): Promise<{ ok: boolean; error?: string }> {
  const clean = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean) || !password) return { ok: false, error: "wrong" };
  const supabase = await serverClient();
  const { error } = await supabase.auth.signInWithPassword({ email: clean, password });
  if (error) {
    if (/rate|too many/i.test(error.message)) return { ok: false, error: "too-many" };
    // Unknown email and wrong password get the same answer, so the form doesn't reveal who is an owner.
    return { ok: false, error: "wrong" };
  }
  redirect("/admin");
}

export async function changePassword(password: string): Promise<{ ok: boolean; error?: string }> {
  const { supabase } = await requireAdmin();
  if (password.length < 8) return { ok: false, error: "too-short" };
  if (password.length > 72) return { ok: false, error: "failed" };
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    console.error(`[admin] change password: ${error.message}`);
    return { ok: false, error: /rate|too many/i.test(error.message) ? "too-many" : "failed" };
  }
  return { ok: true };
}

export async function sendSignInLink(email: string): Promise<{ ok: boolean; error?: string }> {
  const clean = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return { ok: false, error: "failed" };
  const supabase = await serverClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: clean,
    // Owners are added by Sanket (scripts/db-seed.mjs); nobody can sign themselves up.
    options: { shouldCreateUser: false, emailRedirectTo: `${await origin()}/admin/auth/confirm` },
  });
  // An email that isn't an owner gets the same answer, so the form doesn't reveal who is.
  if (error && !/not found|signups not allowed|user/i.test(error.message)) {
    console.error(`[admin] sign-in link: ${error.message}`);
    return { ok: false, error: friendlyAuthError(error.message) };
  }
  return { ok: true };
}

export async function signInWithCode(email: string, code: string): Promise<{ ok: boolean; error?: string }> {
  const supabase = await serverClient();
  const { error } = await supabase.auth.verifyOtp({ email: email.trim().toLowerCase(), token: code.replace(/\D/g, ""), type: "email" });
  if (error) return { ok: false, error: friendlyAuthError(error.message) };
  redirect("/admin");
}

export async function googleSignInUrl(): Promise<{ url?: string; error?: string }> {
  const supabase = await serverClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${await origin()}/admin/auth/confirm` },
  });
  if (error || !data.url) return { error: "failed" };
  return { url: data.url };
}

export async function signOut(): Promise<void> {
  const supabase = await serverClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

// Sarees ------------------------------------------------------------------------------------------

const TYPES: SareeType[] = ["Pure", "Semi"];
const STATUSES: SareeStatus[] = ["Available", "Reserved", "Sold"];

export type SareeInput = {
  /** Empty when adding: the next code is given here. */
  code: string;
  name: string;
  type: SareeType;
  price: number | string;
  status: SareeStatus;
  photos: string[];
  colour: string;
  motif: string;
  border: string;
  zari: string;
  fabric: string;
  length: string;
  blousePiece: string;
  occasions: string[];
  isNew: boolean;
  silkMark: boolean;
  description: string;
};

const text = (v: unknown, max = 200) => String(v ?? "").trim().slice(0, max);

export async function saveSaree(input: SareeInput): Promise<ActionResult> {
  const { supabase, shop } = await requireAdmin();
  const name = text(input.name, 120);
  const price = Number(String(input.price).replace(/[^\d]/g, ""));
  if (!name) return { ok: false, error: "name" };
  if (!Number.isInteger(price) || price <= 0 || price >= 10_000_000) return { ok: false, error: "price" };
  const photos = (input.photos ?? []).filter((p) => typeof p === "string" && (p.startsWith(`${shop.id}/`) || p.startsWith("/images/"))).slice(0, 5);
  if (!photos.length) return { ok: false, error: "photos" };

  const fields = {
    name,
    type: TYPES.includes(input.type) ? input.type : "Pure",
    price,
    status: STATUSES.includes(input.status) ? input.status : "Available",
    photos,
    colour: text(input.colour),
    motif: text(input.motif),
    border: text(input.border),
    zari: text(input.zari),
    fabric: text(input.fabric),
    length: text(input.length),
    blouse_piece: text(input.blousePiece),
    occasions: tidyOccasions((input.occasions ?? []).map((o) => text(o, 40))).slice(0, 8),
    is_new: Boolean(input.isNew),
    silk_mark: Boolean(input.silkMark),
    description: text(input.description, 1200),
  };

  let code = text(input.code, 30).toUpperCase();
  if (code) {
    const { data, error } = await supabase.from("sarees").update(fields).eq("shop_id", shop.id).eq("code", code).select("code");
    // No row back means nothing was saved (a code that isn't there), so don't say it was.
    if (error || !data.length) {
      console.error(`[admin] save ${code}: ${error?.message ?? "no such saree"}`);
      return { ok: false, error: "save" };
    }
  } else {
    // A new saree: next code, shown first. Two tries in case another phone took the code meanwhile.
    for (let attempt = 0; attempt < 2; attempt++) {
      const { data: rows } = await supabase.from("sarees").select("code, sort_order").eq("shop_id", shop.id);
      code = nextCode((rows ?? []).map((r) => r.code), shop.code_prefix ?? "YP");
      const first = Math.min(0, ...(rows ?? []).map((r) => r.sort_order)) - 10;
      const { error } = await supabase.from("sarees").insert({ ...fields, shop_id: shop.id, code, sort_order: first });
      if (!error) break;
      if (attempt === 1 || !/duplicate|unique/i.test(error.message)) {
        console.error(`[admin] add saree: ${error.message}`);
        return { ok: false, error: "save" };
      }
    }
  }
  updateTag(CATALOG_TAG);
  return { ok: true, code };
}

export async function setSareeStatus(code: string, status: SareeStatus): Promise<ActionResult> {
  const { supabase, shop } = await requireAdmin();
  if (!STATUSES.includes(status)) return { ok: false, error: "save" };
  const { data, error } = await supabase.from("sarees").update({ status }).eq("shop_id", shop.id).eq("code", code).select("code");
  if (error || !data.length) return { ok: false, error: "save" };
  updateTag(CATALOG_TAG);
  return { ok: true, code };
}

export async function setSareeHidden(code: string, hidden: boolean): Promise<ActionResult> {
  const { supabase, shop } = await requireAdmin();
  const { data, error } = await supabase.from("sarees").update({ hidden }).eq("shop_id", shop.id).eq("code", code).select("code");
  if (error || !data.length) return { ok: false, error: "save" };
  updateTag(CATALOG_TAG);
  return { ok: true, code };
}

/** Photos removed in the form are deleted from storage once the saree is saved without them. */
export async function removeUnusedPhotos(code: string, paths: string[]): Promise<void> {
  const { supabase, shop } = await requireAdmin();
  const { data } = await supabase.from("sarees").select("photos").eq("shop_id", shop.id).eq("code", code).maybeSingle<Pick<SareeRow, "photos">>();
  const kept = new Set(data?.photos ?? []);
  const unused = paths.filter((p) => p.startsWith(`${shop.id}/`) && !kept.has(p));
  if (!unused.length) return;
  const { error } = await supabase.storage.from(PHOTO_BUCKET).remove(unused);
  if (error) console.error(`[admin] remove photos of ${code}: ${error.message}`);
}

// Shop details ------------------------------------------------------------------------------------

export type ShopInput = {
  name: string;
  whatsappNumber: string;
  phone: string;
  address: string;
  hours: string;
  hoursTable: [string, string][];
  mapUrl: string;
  instagramUrl: string;
  googleReviewsUrl: string;
  showPrices: boolean;
};

/** Links as people type them: "instagram.com/shop" or "http://..." become https. null when it isn't a link. */
function link(v: unknown): string | null {
  const s = text(v, 500);
  if (!s) return "";
  const full = `https://${s.replace(/^https?:\/\//i, "")}`;
  return /^https:\/\/[^\s/]+\.[^\s/]+\S*$/i.test(full) && URL.canParse(full) ? full : null;
}

export async function saveShop(input: ShopInput): Promise<ActionResult> {
  const { supabase, shop, role } = await requireAdmin();
  if (role !== "owner") return { ok: false, error: "save" };
  if (!text(input.name)) return { ok: false, error: "name" };
  // The sample number may stay while the owner changes other details; a new one must be a real number.
  const typed = text(input.whatsappNumber, 30);
  const whatsapp = typed === shop.whatsapp_number ? typed : phoneNumber(typed);
  if (whatsapp !== shop.whatsapp_number && !isPhoneNumber(whatsapp)) return { ok: false, error: "whatsapp" };
  const phone = phoneNumber(text(input.phone, 30));
  if (text(input.phone) && !isPhoneNumber(phone)) return { ok: false, error: "phone" };
  const mapUrl = link(input.mapUrl);
  const instagramUrl = link(input.instagramUrl);
  const googleReviewsUrl = link(input.googleReviewsUrl);
  if (mapUrl === null) return { ok: false, error: "mapUrl" };
  if (instagramUrl === null) return { ok: false, error: "instagramUrl" };
  if (googleReviewsUrl === null) return { ok: false, error: "reviewsUrl" };
  const { data, error } = await supabase
    .from("shops")
    .update({
      name: text(input.name, 80),
      whatsapp_number: whatsapp,
      phone,
      address: text(input.address, 300),
      hours: text(input.hours, 120),
      hours_table: (input.hoursTable ?? [])
        .map(([d, t]) => [text(d, 60), text(t, 60)])
        .filter(([d, t]) => d || t)
        .slice(0, 8),
      map_url: mapUrl,
      instagram_url: instagramUrl,
      google_reviews_url: googleReviewsUrl,
      show_prices: Boolean(input.showPrices),
    })
    .eq("id", shop.id)
    .select("id");
  if (error || !data.length) {
    console.error(`[admin] save shop: ${error?.message ?? "no row changed"}`);
    return { ok: false, error: "save" };
  }
  updateTag(SHOP_TAG);
  // Prices on or off changes every saree card too.
  updateTag(CATALOG_TAG);
  return { ok: true };
}
