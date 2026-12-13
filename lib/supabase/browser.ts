"use client";
import { createBrowserClient } from "@supabase/ssr";
import { supabasePublicKey, supabaseUrl } from "@/lib/supabase/config";

let client: ReturnType<typeof createBrowserClient> | null = null;

/** The owner's session in the browser, shared with the server through cookies. */
export function browserClient() {
  client ??= createBrowserClient(supabaseUrl, supabasePublicKey);
  return client;
}
