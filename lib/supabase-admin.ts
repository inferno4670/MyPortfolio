import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Server-only Supabase client with the service role key.
 *
 * It bypasses row level security, so it is imported by the admin editor only.
 * The key is never sent to the browser: admin pages are server components and
 * the writes happen inside server actions.
 */

const url = process.env.SUPABASE_URL?.trim();
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

export const isAdminStoreConfigured = Boolean(url && serviceKey);

let client: SupabaseClient | null = null;

export function getAdminClient(): SupabaseClient | null {
  if (!url || !serviceKey) return null;

  client ??= createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { "x-application-name": "rehan-portfolio-admin" } },
  });

  return client;
}
