import Link from "next/link";
import { SareeForm } from "@/components/admin/SareeForm";
import { admin } from "@/content/admin";
import { requireAdmin } from "@/lib/admin";
import { BLANK, formContext, loadSaree, rowToInput } from "@/lib/adminSarees";

export default async function NewSaree({ searchParams }: PageProps<"/admin/sarees/new">) {
  const a = await requireAdmin();
  const { nextCode, occasionChoices } = await formContext(a);
  // "Copy into a new saree": everything but the photos and status.
  const from = (await searchParams).from;
  const source = typeof from === "string" ? await loadSaree(a, from) : null;
  const initial = source ? { ...rowToInput(source), photos: [], status: "Available" as const, isNew: true } : BLANK;
  return (
    <div>
      <Link prefetch={false} href="/admin/sarees" className="-ml-2 inline-flex min-h-11 min-w-11 items-center px-2 text-[14px] text-muted">‹ {admin.form.back}</Link>
      <h1 className="text-[28px]">{admin.form.addTitle}</h1>
      <div className="mt-2">
        <SareeForm key={source?.code ?? "blank"} shopId={a.shop.id} code="" nextCode={nextCode} initial={initial} occasionChoices={occasionChoices} />
      </div>
    </div>
  );
}
