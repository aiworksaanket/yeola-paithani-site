import { en } from "@/content/en";
import type { Saree } from "@/lib/types";

/** Pure or Semi, always written out (never colour alone). */
export function TypeLabel({ type, long = false }: { type: Saree["type"]; long?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[0.8125rem] tracking-[0.04em] text-ink">
      <span aria-hidden="true" className={`inline-block size-1.5 rotate-45 ${type === "Pure" ? "bg-zari" : "border border-zari"}`} />
      {long ? (type === "Pure" ? en.labels.pureLong : en.labels.semiLong) : `${en.labels[type]} Paithani`}
    </span>
  );
}

/** Reserved or Sold, as a sand pill. Nothing for Available. */
export function StatusLabel({ status, className = "" }: { status: Saree["status"]; className?: string }) {
  if (status === "Available") return null;
  return (
    <span className={`inline-flex min-h-6 items-center rounded-full bg-sand px-2.5 text-[0.75rem] font-medium uppercase tracking-[0.08em] text-ink ${className}`}>
      {en.labels[status]}
    </span>
  );
}
