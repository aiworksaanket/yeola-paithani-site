"use client";

import { useState, useTransition } from "react";
import { changePassword } from "@/app/admin/actions";
import { admin } from "@/content/admin";
import { attempt } from "@/lib/attempt";

const t = admin.password;

/** On the More tab: set a new password while signed in. */
export function ChangePassword() {
  const [one, setOne] = useState("");
  const [two, setTwo] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  return (
    <form
      className="mt-8 rounded-[var(--radius-card)] border border-line bg-paper p-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (one.length < 8) return setMessage({ ok: false, text: t.tooShort });
        if (one !== two) return setMessage({ ok: false, text: t.noMatch });
        setMessage(null);
        start(async () => {
          const r = await attempt(() => changePassword(one));
          if (!r) setMessage({ ok: false, text: admin.login.offline });
          else if (r.ok) {
            setOne("");
            setTwo("");
            setMessage({ ok: true, text: t.done });
          } else setMessage({ ok: false, text: r.error === "too-short" ? t.tooShort : r.error === "too-many" ? admin.login.tooMany : t.failed });
        });
      }}
    >
      <h2 className="font-serif text-[20px] text-heading">{t.title}</h2>
      <label htmlFor="new-password" className="field-label mt-4">{t.fresh}</label>
      <input id="new-password" type="password" autoComplete="new-password" value={one} onChange={(e) => setOne(e.target.value)} className="field" />
      <label htmlFor="new-password-2" className="field-label mt-4">{t.again}</label>
      <input id="new-password-2" type="password" autoComplete="new-password" value={two} onChange={(e) => setTwo(e.target.value)} className="field" />
      <p className="field-help mt-2">{t.help}</p>
      {message && (
        <p role={message.ok ? "status" : "alert"} className={`mt-3 text-[14px] ${message.ok ? "text-peacock" : "text-wine"}`}>
          {message.text}
        </p>
      )}
      <button className="btn btn-pill mt-4 w-full" disabled={pending || !one || !two}>
        {pending ? t.saving : t.save}
      </button>
    </form>
  );
}
