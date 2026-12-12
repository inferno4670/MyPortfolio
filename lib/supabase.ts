import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Server-only Supabase client.
 *
 * Reads use the publishable (anon) key and are constrained by row level
 * security: the public site can only ever see rows marked `published`.
 * These variables are deliberately not prefixed with NEXT_PUBLIC_, so no key
 * or query is ever shipped to the browser.
 */

const url = process.env.SUPABASE_URL?.trim();
const key = process.env.SUPABASE_ANON_KEY?.trim();

export const isSupabaseConfigured = Boolean(url && key);

let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!url || !key) return null;

  client ??= createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { "x-application-name": "rehan-portfolio" } },
  });

  return client;
}
