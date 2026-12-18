"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { saveShop, type ShopInput } from "@/app/admin/actions";
import { admin } from "@/content/admin";
import { attempt } from "@/lib/attempt";
import { isPhoneNumber, phoneNumber } from "@/lib/shopDetails";

const t = admin.shop;

type Note = { ok: boolean; text: string } | null;

/**
 * The fields start again from what was saved (a number typed as 98765 43210 comes back with its 91),
 * while the "Saved" note lives out here so it stays on screen.
 */
export function ShopForm({ initial, version }: { initial: ShopInput; version: string }) {
  const [note, setNote] = useState<Note>(null);
  return <ShopFields key={version} initial={initial} note={note} setNote={setNote} />;
}

function ShopFields({ initial, note, setNote }: { initial: ShopInput; note: Note; setNote: (n: Note) => void }) {
  const router = useRouter();
  const [v, setV] = useState(initial);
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
          const r = await attempt(() => saveShop(v));
          if (r?.ok) {
            setNote({ ok: true, text: t.saved });
            router.refresh();
          } else setNote({ ok: false, text: t.errors[(r?.error ?? "save") as keyof typeof t.errors] ?? t.errors.save });
        });
      }}
    >
      {input("name", t.name)}
      {input("whatsappNumber", t.whatsapp, { help: t.whatsappHelp, mode: "tel" })}
      {!isPhoneNumber(phoneNumber(initial.whatsappNumber)) && <p className="mt-2 text-[14px] text-wine">{t.whatsappSample}</p>}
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
