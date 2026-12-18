import { Fresh } from "@/components/admin/Fresh";
import { SareeList, type ListSaree } from "@/components/admin/SareeList";
import { admin } from "@/content/admin";
import { requireAdmin } from "@/lib/admin";
import type { SareeRow } from "@/lib/db";
import { photoUrl } from "@/lib/supabase/config";

export default async function AdminSarees({ searchParams }: PageProps<"/admin/sarees">) {
  const { supabase, shop } = await requireAdmin();
  const { data } = await supabase
    .from("sarees")
    .select("code, name, colour, price, status, hidden, photos, sort_order")
    .eq("shop_id", shop.id)
    .order("sort_order")
    .order("code");
  const sarees: ListSaree[] = ((data ?? []) as SareeRow[]).map((r) => ({
    code: r.code,
    name: r.name,
    colour: r.colour,
    price: r.price,
    status: r.status,
    hidden: r.hidden,
    cover: r.photos[0] ? photoUrl(r.photos[0]) : null,
  }));
  const show = (await searchParams).show;
  return (
    <div>
      <h1 className="text-[28px]">{admin.list.title}</h1>
      <Fresh>
        <SareeList sarees={sarees} initialShow={typeof show === "string" ? show : "All"} />
      </Fresh>
    </div>
  );
}
