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
import { nextCode, type SareeRow } from "@/lib/db";
import { SHOP_TAG } from "@/lib/shop";
import { digitsOnly } from "@/lib/shopDetails";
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
    occasions: [...new Set((input.occasions ?? []).map((o) => text(o, 40)).filter(Boolean))].slice(0, 8),
    is_new: Boolean(input.isNew),
    silk_mark: Boolean(input.silkMark),
    description: text(input.description, 1200),
  };

  let code = text(input.code, 30).toUpperCase();
  if (code) {
    const { error } = await supabase.from("sarees").update(fields).eq("shop_id", shop.id).eq("code", code);
    if (error) {
      console.error(`[admin] save ${code}: ${error.message}`);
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
  const { error } = await supabase.from("sarees").update({ status }).eq("shop_id", shop.id).eq("code", code);
  if (error) return { ok: false, error: "save" };
  updateTag(CATALOG_TAG);
  return { ok: true, code };
}

export async function setSareeHidden(code: string, hidden: boolean): Promise<ActionResult> {
  const { supabase, shop } = await requireAdmin();
  const { error } = await supabase.from("sarees").update({ hidden }).eq("shop_id", shop.id).eq("code", code);
  if (error) return { ok: false, error: "save" };
  updateTag(CATALOG_TAG);
  return { ok: true, code };
}

/** Photos removed in the form are deleted from storage once the saree is saved without them. */
export async function removeUnusedPhotos(code: string, paths: string[]): Promise<void> {
  const { supabase, shop } = await requireAdmin();
  const { data } = await supabase.from("sarees").select("photos").eq("shop_id", shop.id).eq("code", code).maybeSingle<Pick<SareeRow, "photos">>();
  const kept = new Set(data?.photos ?? []);
  const unused = paths.filter((p) => p.startsWith(`${shop.id}/`) && !kept.has(p));
  if (unused.length) await supabase.storage.from(PHOTO_BUCKET).remove(unused);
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

const link = (v: unknown) => {
  const s = text(v, 500);
  return /^https:\/\/\S+$/i.test(s) ? s : "";
};

export async function saveShop(input: ShopInput): Promise<ActionResult> {
  const { supabase, shop, role } = await requireAdmin();
  if (role !== "owner") return { ok: false, error: "save" };
  const whatsapp = digitsOnly(text(input.whatsappNumber, 30));
  if (!text(input.name) || whatsapp.length < 10) return { ok: false, error: "save" };
  const { error } = await supabase
    .from("shops")
    .update({
      name: text(input.name, 80),
      whatsapp_number: whatsapp,
      phone: digitsOnly(text(input.phone, 30)),
      address: text(input.address, 300),
      hours: text(input.hours, 120),
      hours_table: (input.hoursTable ?? [])
        .map(([d, t]) => [text(d, 60), text(t, 60)])
        .filter(([d, t]) => d || t)
        .slice(0, 8),
      map_url: link(input.mapUrl),
      instagram_url: link(input.instagramUrl),
      google_reviews_url: link(input.googleReviewsUrl),
      show_prices: Boolean(input.showPrices),
    })
    .eq("id", shop.id);
  if (error) {
    console.error(`[admin] save shop: ${error.message}`);
    return { ok: false, error: "save" };
  }
  updateTag(SHOP_TAG);
  // Prices on or off changes every saree card too.
  updateTag(CATALOG_TAG);
  return { ok: true };
}
