/**
 * Browser Supabase client — ONLY for the browser.
 *
 * NEVER import this file from server code or from any module that may
 * be bundled into the client. The publishable/anon key is safe by design,
 * but this module's contents must not leak into server bundles beyond
 * what is already public.
 */
import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseBrowserConfigured } from "./config";

/**
 * Returns a browser-side Supabase client, or null when the browser
 * configuration is missing (treated as "not configured" — honest state).
 */
export function createSupabaseBrowserClient(): SupabaseClient | null {
  if (!isSupabaseBrowserConfigured) return null;
  return createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookieOptions: {
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
    },
  });
}

/** True when the browser has a configured Supabase client. */
export const isSupabaseClientReady = isSupabaseBrowserConfigured;
