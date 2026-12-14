/**
 * ShopNekt — Supabase project configuration (single source of truth).
 *
 * READ-ONLY sentinel. This module never creates clients — it only reads
 * environment variables and exposes safe sentinels.
 *
 * Environment variables (see `.env.example`):
 *   NEXT_PUBLIC_SUPABASE_URL  — public, browser-safe (project URL)
 *   NEXT_PUBLIC_SUPABASE_ANON_KEY — public, browser-safe (publishable/anon key)
 *   SUPABASE_SECRET_KEY       — server-only, never browser
 *
 * Rule: the anon/publishable key is safe for the browser by design.
 * The service-role/secret key must NEVER appear in client code,
 * the NEXT_PUBLIC_* prefix, git, or logs.
 */

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** True only when the browser-side Supabase configuration is present. */
export const isSupabaseBrowserConfigured =
  SUPABASE_URL.length > 0 && SUPABASE_ANON_KEY.length > 0;

/** Server-only secret — must NEVER be referenced from client code. */
export const SUPABASE_SECRET_KEY = process.env.SUPABASE_SECRET_KEY ?? "";

/**
 * True only when server-side secret configuration exists.
 * Call this from server code paths only (route handlers, server actions).
 */
export const isSupabaseSecretConfigured =
  SUPABASE_URL.length > 0 && SUPABASE_SECRET_KEY.length > 0;

/**
 * Fail-fast helper for server code. Throws a clear, actionable error when
 * server-only configuration is missing. Never called from client code.
 */
export function requireSupabaseSecrets(): { url: string; key: string } {
  if (!isSupabaseSecretConfigured) {
    throw new Error(
      "Server-side Supabase configuration is missing. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY (server-only) before deploying.",
    );
  }
  return { url: SUPABASE_URL, key: SUPABASE_SECRET_KEY };
}
