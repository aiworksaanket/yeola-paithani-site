/** Ref tags come from ad links: ?ref=wedding-ad, or utm_campaign when there is no ref. */

export const REF_STORAGE_KEY = "yp-ref";
const MAX_LENGTH = 40;

/** Letters, numbers and dashes only, at most 40 characters. Anything else gives null. */
export function sanitizeRef(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const value = raw.trim();
  if (!value || value.length > MAX_LENGTH) return null;
  return /^[A-Za-z0-9-]+$/.test(value) ? value : null;
}

/** Read the ref from a query string: `ref` first, then `utm_campaign`. */
export function refFromSearch(search: string): string | null {
  const params = new URLSearchParams(search);
  return sanitizeRef(params.get("ref")) ?? sanitizeRef(params.get("utm_campaign"));
}
