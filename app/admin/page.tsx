import Link from "next/link";
import { redirect } from "next/navigation";
import { NotConfigured } from "@/components/admin/NotConfigured";
import { admin } from "@/content/admin";
import { adminState } from "@/lib/admin";

const ORDER = ["Available", "Reserved", "Sold", "Hidden"] as const;

export default async function AdminHome() {
  const state = await adminState();
  if (state.kind === "not-configured") return <NotConfigured />;
  if (state.kind !== "ok") redirect("/admin/login");
  const { supabase, shop } = state;
  const { data } = await supabase.from("sarees").select("status, hidden").eq("shop_id", shop.id);
  const counts: Record<string, number> = { Available: 0, Reserved: 0, Sold: 0, Hidden: 0 };
  for (const r of data ?? []) counts[r.hidden ? "Hidden" : r.status]++;

  return (
    <div>
      <p className="text-muted">{admin.home.hello}</p>
      <h1 className="text-[28px] leading-tight">{shop.name}</h1>

      <Link prefetch={false} href="/admin/sarees/new" className="mt-6 flex items-center gap-4 rounded-[16px] bg-peacock p-5 text-on-dark active:scale-[0.99]">
        <span className="grid size-12 shrink-0 place-items-center rounded-[12px] bg-on-dark/15 text-[28px] leading-none" aria-hidden="true">+</span>
        <span>
          <span className="block font-serif text-[22px]">{admin.home.add}</span>
          <span className="mt-1 block text-[14px] text-on-dark/75">{admin.home.addText}</span>
        </span>
      </Link>

      <h2 className="mt-9 text-[20px]">{admin.home.counts}</h2>
      <ul className="mt-3 grid grid-cols-2 gap-3">
        {ORDER.map((s) => (
          <li key={s}>
            <Link prefetch={false} href={`/admin/sarees?show=${s}`} className="block rounded-[var(--radius-card)] border border-line bg-paper p-4">
              <span className="block font-serif text-[30px] leading-none text-heading">{counts[s]}</span>
              <span className="mt-2 block text-[14px] text-muted">{admin.status[s]}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-6 grid gap-3">
        <Link prefetch={false} href="/admin/sarees" className="btn btn-pill w-full">{admin.home.allSarees}</Link>
        <Link prefetch={false} href="/admin/shop" className="btn btn-pill w-full">{admin.home.shop}</Link>
      </div>
    </div>
  );
}
