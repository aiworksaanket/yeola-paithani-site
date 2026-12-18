/** Loading sarees for the panel's forms. Server only. */
import "server-only";
import type { SareeInput } from "@/app/admin/actions";
import type { Admin } from "@/lib/admin";
import { nextCode, tidyOccasions, type SareeRow } from "@/lib/db";

const DEFAULT_OCCASIONS = ["Bridal", "Festive", "Wedding guest", "Gift"];

export async function formContext({ supabase, shop }: Admin) {
  const { data } = await supabase.from("sarees").select("code, occasions").eq("shop_id", shop.id);
  const rows = (data ?? []) as Pick<SareeRow, "code" | "occasions">[];
  const used = rows.flatMap((r) => r.occasions);
  return {
    nextCode: nextCode(rows.map((r) => r.code), shop.code_prefix ?? "YP"),
    occasionChoices: tidyOccasions([...DEFAULT_OCCASIONS, ...used]),
  };
}

export async function loadSaree({ supabase, shop }: Admin, code: string): Promise<SareeRow | null> {
  const { data } = await supabase.from("sarees").select("*").eq("shop_id", shop.id).eq("code", code.toUpperCase()).maybeSingle<SareeRow>();
  return data ?? null;
}

export function rowToInput(r: SareeRow): Omit<SareeInput, "code"> {
  return {
    name: r.name,
    type: r.type,
    price: String(r.price),
    status: r.status,
    photos: r.photos,
    colour: r.colour,
    motif: r.motif,
    border: r.border,
    zari: r.zari,
    fabric: r.fabric,
    length: r.length,
    blousePiece: r.blouse_piece,
    occasions: tidyOccasions(r.occasions),
    isNew: r.is_new,
    silkMark: r.silk_mark,
    description: r.description,
  };
}

/** What most Paithanis share, so a new saree needs little typing. */
export const BLANK: Omit<SareeInput, "code"> = {
  name: "",
  type: "Pure",
  price: "",
  status: "Available",
  photos: [],
  colour: "",
  motif: "",
  border: "",
  zari: "Gold zari",
  fabric: "Silk",
  length: "6.3 m including blouse piece",
  blousePiece: "Included, unstitched",
  occasions: [],
  isNew: true,
  silkMark: false,
  description: "",
};
