import Link from "next/link";
import { notFound } from "next/navigation";
import { Fresh } from "@/components/admin/Fresh";
import { SareeForm } from "@/components/admin/SareeForm";
import { SavedBanner } from "@/components/admin/SavedBanner";
import { HideButton } from "@/components/admin/HideButton";
import { admin } from "@/content/admin";
import { requireAdmin } from "@/lib/admin";
import { formContext, loadSaree, rowToInput } from "@/lib/adminSarees";

export default async function EditSaree({ params, searchParams }: PageProps<"/admin/sarees/[code]">) {
  const a = await requireAdmin();
  const { code } = await params;
  const row = await loadSaree(a, code);
  if (!row) notFound();
  const { occasionChoices } = await formContext(a);
  const saved = (await searchParams).saved === "1";
  const t = admin.form;
  const initial = rowToInput(row);
  return (
    <div>
      <Link prefetch={false} href="/admin/sarees" className="-ml-2 inline-flex min-h-11 min-w-11 items-center px-2 text-[14px] text-muted">‹ {t.back}</Link>
      <h1 className="text-[28px]">{t.editTitle(row.code)}</h1>
      {saved && <SavedBanner path={`/s/${row.code.toLowerCase()}`} hidden={row.hidden} />}
      {row.hidden && <p className="mt-4 rounded-[var(--radius-card)] border border-line bg-paper p-4 text-[14px]">{t.hiddenNote}</p>}
      <div className="mt-2">
        {/* Starts again when the saved details change, but not when the saree is only hidden or shown,
            so anything typed and not saved yet stays. */}
        <Fresh>
          <SareeForm key={JSON.stringify(initial)} shopId={a.shop.id} code={row.code} nextCode={row.code} initial={initial} occasionChoices={occasionChoices} />
        </Fresh>
      </div>
      <div className="mt-8 grid gap-3">
        <Link prefetch={false} href={`/admin/sarees/new?from=${row.code.toLowerCase()}`} className="btn btn-pill w-full">{t.duplicate}</Link>
        <HideButton key={row.code} code={row.code} hidden={row.hidden} />
      </div>
    </div>
  );
}
