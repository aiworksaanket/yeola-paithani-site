/** Who is using /admin, and which shop they may change. Server only. */
import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { ShopRow } from "@/lib/db";
import { shopSlug, supabaseConfigured } from "@/lib/supabase/config";
import { serverClient } from "@/lib/supabase/server";

export type Admin = {
  email: string;
  role: "owner" | "staff";
  shop: ShopRow;
  supabase: Awaited<ReturnType<typeof serverClient>>;
};

export type AdminState =
  | { kind: "not-configured" }
  | { kind: "signed-out" }
  | { kind: "not-member"; email: string }
  | ({ kind: "ok" } & Admin);

export async function adminState(): Promise<AdminState> {
  // Always per request: the panel shows live data and who is signed in.
  await connection();
  if (!supabaseConfigured()) return { kind: "not-configured" };
  const supabase = await serverClient();
  const { data } = await supabase.auth.getUser();
  const email = data.user?.email?.toLowerCase();
  if (!email) return { kind: "signed-out" };

  const { data: shop, error } = await supabase.from("shops").select("*").eq("slug", shopSlug).maybeSingle<ShopRow>();
  // The database didn't answer: show the error page, not "you aren't on the list".
  if (error) throw new Error(`could not read the shop: ${error.message}`);
  if (!shop) return { kind: "not-member", email };
  // The rules only show a person their own membership rows.
  const { data: member, error: memberError } = await supabase
    .from("members")
    .select("role")
    .eq("shop_id", shop.id)
    .maybeSingle<{ role: "owner" | "staff" }>();
  if (memberError) throw new Error(`could not read the members: ${memberError.message}`);
  if (!member) return { kind: "not-member", email };
  return { kind: "ok", email, role: member.role, shop, supabase };
}

/** For pages and actions that need a signed-in member: sends anyone else to the sign-in page. */
export async function requireAdmin(): Promise<Admin> {
  const state = await adminState();
  if (state.kind !== "ok") redirect("/admin/login");
  return state;
}
