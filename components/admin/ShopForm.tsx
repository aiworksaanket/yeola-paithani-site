"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { saveShop, type ShopInput } from "@/app/admin/actions";
import { admin } from "@/content/admin";

const t = admin.shop;

export function ShopForm({ initial }: { initial: ShopInput }) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const set = <K extends keyof ShopInput>(key: K, value: ShopInput[K]) => setV((x) => ({ ...x, [key]: value }));

  const input = (key: "name" | "whatsappNumber" | "phone" | "address" | "hours" | "mapUrl" | "instagramUrl" | "googleReviewsUrl", label: string, opts: { help?: string; mode?: "tel" | "url" } = {}) => (
    <div className="mt-5">
      <label htmlFor={key} className="field-label">{label}</label>
      <input
        id={key}
        className="field"
        type={opts.mode === "url" ? "url" : opts.mode === "tel" ? "tel" : "text"}
        inputMode={opts.mode === "tel" ? "tel" : opts.mode === "url" ? "url" : undefined}
        value={v[key]}
        onChange={(e) => set(key, e.target.value)}
      />
      {opts.help && <p className="field-help">{opts.help}</p>}
    </div>
  );

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        setNote(null);
        start(async () => {
          const r = await saveShop(v);
          setNote(r.ok ? { ok: true, text: t.saved } : { ok: false, text: admin.form.errors.save });
          if (r.ok) router.refresh();
        });
      }}
    >
      {input("name", t.name)}
      {input("whatsappNumber", t.whatsapp, { help: t.whatsappHelp, mode: "tel" })}
      {input("phone", t.phone, { help: t.phoneHelp, mode: "tel" })}
      {input("address", t.address)}
      {input("hours", t.hours)}

      <fieldset className="mt-5">
        <legend className="field-label">{t.hoursTable}</legend>
        {v.hoursTable.map(([day, time], i) => (
          <div key={i} className="mt-2 grid grid-cols-[1fr_1fr_auto] gap-2">
            <input aria-label={`${t.day} ${i + 1}`} className="field" value={day} onChange={(e) => set("hoursTable", v.hoursTable.map((r, j) => (j === i ? [e.target.value, r[1]] : r)))} />
            <input aria-label={`${t.time} ${i + 1}`} className="field" value={time} onChange={(e) => set("hoursTable", v.hoursTable.map((r, j) => (j === i ? [r[0], e.target.value] : r)))} />
            <button type="button" aria-label={t.removeRow} className="grid size-12 place-items-center text-[20px] text-muted" onClick={() => set("hoursTable", v.hoursTable.filter((_, j) => j !== i))}>×</button>
          </div>
        ))}
        <button type="button" className="link mt-2 min-h-11" onClick={() => set("hoursTable", [...v.hoursTable, ["", ""]])}>{t.addRow}</button>
      </fieldset>

      {input("mapUrl", t.mapUrl, { mode: "url" })}
      {input("instagramUrl", t.instagramUrl, { mode: "url" })}
      {input("googleReviewsUrl", t.reviewsUrl, { mode: "url" })}

      <div className="mt-5">
        <div className="switch-row">
          <span>{t.showPrices}</span>
          <button type="button" role="switch" aria-checked={v.showPrices} aria-label={t.showPrices} className="switch" onClick={() => set("showPrices", !v.showPrices)} />
        </div>
        <p className="field-help">{t.showPricesHelp}</p>
      </div>

      <div className="sticky bottom-[calc(4rem+var(--safe-bottom))] z-20 -mx-4 mt-8 border-t border-line bg-cream/95 px-4 py-3 backdrop-blur">
        {note && <p role={note.ok ? "status" : "alert"} className={`mb-2 text-[14px] ${note.ok ? "text-peacock" : "text-wine"}`}>{note.ok ? "✓ " : ""}{note.text}</p>}
        <button className="btn btn-primary w-full" disabled={pending}>{t.save}</button>
      </div>
    </form>
  );
}
