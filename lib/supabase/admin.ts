/**
 * SERVER-ONLY Supabase admin client — service-role / secret key.
 *
 * NEVER import this file from client code. It runs only in server code
 * (Route Handlers, Server Actions, Server Components).
 * It must never appear in the browser bundle.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { isSupabaseSecretConfigured, requireSupabaseSecrets } from "./config";

/**
 * Creates a server-only admin client using the secret key.
 * Throws a clear actionable error when server-side secrets are missing.
 */
export function createSupabaseAdminClient(): SupabaseClient {
  const { url, key } = requireSupabaseSecrets();
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** True when the server-side secret is available. */
export const isSupabaseAdminConfigured = isSupabaseSecretConfigured;
