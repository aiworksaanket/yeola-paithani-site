"use client";

import { useState, useTransition } from "react";
import { googleSignInUrl, sendSignInLink, signInWithCode } from "@/app/admin/actions";
import { admin } from "@/content/admin";

const t = admin.login;
const errorText = (e?: string) => (e === "too-many" ? t.tooMany : e === "expired" ? t.linkExpired : t.failed);

/** Email first (a link, or the 6-digit code from the same email), Google as the other way in. */
export function LoginForm({ initialError }: { initialError?: string }) {
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | undefined>(initialError);
  const [pending, start] = useTransition();

  if (sentTo) {
    return (
      <div className="mt-6">
        <p role="status" className="rounded-[var(--radius-card)] border border-line bg-paper p-4">
          {t.sent(sentTo)}
        </p>
        <form
          className="mt-6"
          onSubmit={(e) => {
            e.preventDefault();
            setError(undefined);
            start(async () => {
              const r = await signInWithCode(sentTo, code);
              if (r && !r.ok) setError(errorText(r.error));
            });
          }}
        >
          <label htmlFor="code" className="field-label">
            {t.codeLabel}
          </label>
          <input
            id="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9 ]*"
            maxLength={8}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="field text-center text-[22px] tracking-[0.3em]"
          />
          {error && <p role="alert" className="mt-3 text-[14px] text-wine">{error}</p>}
          <button className="btn btn-primary mt-4 w-full" disabled={pending || code.replace(/\D/g, "").length < 6}>
            {t.codeButton}
          </button>
        </form>
        <button type="button" className="link mt-6 min-h-11" onClick={() => { setSentTo(null); setCode(""); setError(undefined); }}>
          {t.again}
        </button>
      </div>
    );
  }

  return (
    <div className="mt-4">
      <p className="text-muted">{t.text}</p>
      <form
        className="mt-6"
        onSubmit={(e) => {
          e.preventDefault();
          setError(undefined);
          start(async () => {
            const r = await sendSignInLink(email);
            if (r.ok) setSentTo(email.trim().toLowerCase());
            else setError(errorText(r.error));
          });
        }}
      >
        <label htmlFor="email" className="field-label">
          {t.email}
        </label>
        <input id="email" type="email" inputMode="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="field" />
        {error && <p role="alert" className="mt-3 text-[14px] text-wine">{error}</p>}
        <button className="btn btn-primary mt-4 w-full" disabled={pending}>
          {pending ? t.sending : t.send}
        </button>
      </form>
      <p className="my-6 text-center text-[13px] uppercase tracking-[0.12em] text-muted">{t.or}</p>
      <button
        type="button"
        className="btn btn-pill w-full gap-3"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const r = await googleSignInUrl();
            if (r.url) window.location.assign(r.url);
            else setError(t.failed);
          })
        }
      >
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="currentColor" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3zM12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22zm-5.6-8a6 6 0 0 1 0-3.9V7.5H3.1a10 10 0 0 0 0 9zM12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.8A10 10 0 0 0 3.1 7.5l3.3 2.6C7.2 7.8 9.4 6 12 6z" />
        </svg>
        {t.google}
      </button>
    </div>
  );
}
