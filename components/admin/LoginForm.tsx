"use client";

import { useState, useTransition } from "react";
import { googleSignInUrl, sendSignInLink, signInWithCode, signInWithPassword } from "@/app/admin/actions";
import { admin } from "@/content/admin";
import { attempt } from "@/lib/attempt";

const t = admin.login;
const errorText = (e?: string) =>
  e === "too-many" ? t.tooMany : e === "expired" ? t.linkExpired : e === "wrong" ? t.wrong : t.failed;
/** Google stays hidden until it is set up in Supabase (docs/ADMIN-SETUP.md), so it never shows an error. */
const GOOGLE_ON = process.env.NEXT_PUBLIC_ADMIN_GOOGLE === "on";

/** Email and password first. An emailed link (or its 6-digit code) is the other way in. */
export function LoginForm({ initialError }: { initialError?: string }) {
  // An expired link says "ask for a new one below", so open on the form that sends one.
  const [mode, setMode] = useState<"password" | "link">(initialError ? "link" : "password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | undefined>(initialError);
  const [pending, start] = useTransition();

  const switchTo = (m: "password" | "link") => {
    setMode(m);
    setError(undefined);
  };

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
              const r = await attempt(() => signInWithCode(sentTo, code));
              if (!r) setError(t.offline);
              else if (!r.ok) setError(errorText(r.error));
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

  const emailField = (
    <>
      <label htmlFor="email" className="field-label">
        {t.email}
      </label>
      <input id="email" type="email" inputMode="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className="field" />
    </>
  );

  return (
    <div className="mt-4">
      {mode === "password" ? (
        <>
          <p className="text-muted">{t.text}</p>
          <form
            className="mt-6"
            onSubmit={(e) => {
              e.preventDefault();
              setError(undefined);
              start(async () => {
                const r = await attempt(() => signInWithPassword(email, password));
                if (!r) setError(t.offline);
                else if (!r.ok) setError(errorText(r.error));
              });
            }}
          >
            {emailField}
            <label htmlFor="password" className="field-label mt-4">
              {t.password}
            </label>
            <div className="relative">
              <input
                id="password"
                type={show ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="field pr-20"
              />
              <button
                type="button"
                aria-pressed={show}
                aria-controls="password"
                onClick={() => setShow((v) => !v)}
                className="absolute inset-y-0 right-0 min-h-11 min-w-16 px-3 text-[14px] text-muted"
              >
                {show ? t.hidePassword : t.showPassword}
              </button>
            </div>
            {error && <p role="alert" className="mt-3 text-[14px] text-wine">{error}</p>}
            <button className="btn btn-primary mt-5 w-full" disabled={pending}>
              {pending ? t.signingIn : t.signIn}
            </button>
          </form>
          <p className="field-help mt-4">{t.forgot}</p>
          <button type="button" className="link mt-2 min-h-11" onClick={() => switchTo("link")}>
            {t.useLink}
          </button>
        </>
      ) : (
        <>
          <p className="text-muted">{t.linkText}</p>
          <form
            className="mt-6"
            onSubmit={(e) => {
              e.preventDefault();
              setError(undefined);
              start(async () => {
                const r = await attempt(() => sendSignInLink(email));
                if (!r) setError(t.offline);
                else if (r.ok) setSentTo(email.trim().toLowerCase());
                else setError(errorText(r.error));
              });
            }}
          >
            {emailField}
            {error && <p role="alert" className="mt-3 text-[14px] text-wine">{error}</p>}
            <button className="btn btn-primary mt-4 w-full" disabled={pending}>
              {pending ? t.sending : t.send}
            </button>
          </form>
          <button type="button" className="link mt-4 min-h-11" onClick={() => switchTo("password")}>
            {t.usePassword}
          </button>
        </>
      )}
      {GOOGLE_ON && (
        <>
          <p className="my-6 text-center text-[13px] uppercase tracking-[0.12em] text-muted">{t.or}</p>
          <button
            type="button"
            className="btn btn-pill w-full gap-3"
            disabled={pending}
            onClick={() =>
              start(async () => {
                const r = await attempt(() => googleSignInUrl());
                if (r?.url) window.location.assign(r.url);
                else setError(t.failed);
              })
            }
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="currentColor" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3zM12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22zm-5.6-8a6 6 0 0 1 0-3.9V7.5H3.1a10 10 0 0 0 0 9zM12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.8A10 10 0 0 0 3.1 7.5l3.3 2.6C7.2 7.8 9.4 6 12 6z" />
            </svg>
            {t.google}
          </button>
        </>
      )}
    </div>
  );
}
