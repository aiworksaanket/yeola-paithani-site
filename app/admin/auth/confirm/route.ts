/**
 * Where the email link and Google sign-in land. Handles both kinds of link Supabase can send:
 *   ?token_hash=…&type=email  works even if the link opens in another browser on the phone
 *   ?code=…                   the browser that asked for it (Google, or the default email template)
 */
import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { serverClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const code = url.searchParams.get("code");
  const supabase = await serverClient();

  let ok = false;
  if (tokenHash && type) ok = !(await supabase.auth.verifyOtp({ token_hash: tokenHash, type })).error;
  else if (code) ok = !(await supabase.auth.exchangeCodeForSession(code)).error;

  // Back to the address the phone used (the server may listen on 0.0.0.0, which isn't one).
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? url.host;
  const proto = request.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", "");
  return NextResponse.redirect(new URL(ok ? "/admin" : "/admin/login?error=expired", `${proto}://${host}`));
}
