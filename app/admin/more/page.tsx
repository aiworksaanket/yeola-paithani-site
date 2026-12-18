import Link from "next/link";
import { signOut } from "@/app/admin/actions";
import { Fresh } from "@/components/admin/Fresh";
import { ChangePassword } from "@/components/admin/ChangePassword";
import { admin } from "@/content/admin";
import { requireAdmin } from "@/lib/admin";

export default async function More() {
  const { email } = await requireAdmin();
  const t = admin.more;
  return (
    <div>
      <h1 className="text-[28px]">{t.title}</h1>
      <ul className="mt-5 overflow-hidden rounded-[var(--radius-card)] border border-line bg-paper">
        <li className="border-b border-line">
          <Link prefetch={false} href="/admin/shop" className="flex min-h-14 items-center justify-between px-4">{t.shop}<span aria-hidden="true">›</span></Link>
        </li>
        <li>
          <Link prefetch={false} href="/" target="_blank" className="flex min-h-14 items-center justify-between px-4">{admin.viewSite}<span aria-hidden="true">↗</span></Link>
        </li>
      </ul>
      <Fresh>
        <ChangePassword />
      </Fresh>
      <div className="mt-8 rounded-[var(--radius-card)] border border-line bg-paper p-4">
        <p className="text-[14px] text-muted">{t.account}</p>
        <p className="mt-1 break-all">{email}</p>
        <form action={signOut} className="mt-4">
          <button className="btn btn-pill w-full">{t.signOut}</button>
        </form>
      </div>
    </div>
  );
}
