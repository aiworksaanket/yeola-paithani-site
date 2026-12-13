import { MinusIcon, PlusIcon } from "@/components/Icons";

/**
 * Accordions with a + that turns into −, hairlines between, closed by default. Native
 * details/summary, so they work without JavaScript and with the keyboard.
 */
export function AccordionList({ items, note, idPrefix }: { items: { title: string; body: string; id?: string }[]; note?: string; idPrefix?: string }) {
  return (
    <div className="border-t border-line">
      {items.map((item) => (
        <details key={item.title} id={item.id ?? (idPrefix ? `${idPrefix}-${item.title.toLowerCase().replace(/\s+/g, "-")}` : undefined)} className="group border-b border-line">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-serif text-[19px] font-medium text-heading">
            {item.title}
            <span className="grid size-6 shrink-0 place-items-center text-ink" aria-hidden="true">
              <PlusIcon size={18} className="group-open:hidden" />
              <MinusIcon size={18} className="hidden group-open:block" />
            </span>
          </summary>
          <div className="pb-5">
            <p className="measure">{item.body}</p>
            {note && <p className="mt-2 text-[0.8125rem] text-muted">{note}</p>}
          </div>
        </details>
      ))}
    </div>
  );
}
