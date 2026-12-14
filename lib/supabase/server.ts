/**
 * Server-side Supabase client — for Server Components, Server Actions
 * and Route Handlers. Reads auth cookies from the incoming request.
 *
 * NEVER import this file from client components.
 */
import { cookies } from "next/headers";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseBrowserConfigured } from "./config";

/** Returns a server Supabase client when configured, or null otherwise. */
export async function createSupabaseServerClient(): Promise<SupabaseClient | null> {
  if (!isSupabaseBrowserConfigured) return null;

  const cookieStore = await cookies();

  return createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      get(name: string) {
        const value = cookieStore.get(name)?.value;
        return value;
      },
      set(name: string, value: string, options: CookieOptions) {
        // Server Components cannot set cookies — wrap in try/catch and let
        // Server Actions / Route Handlers set cookies instead.
        try {
          cookieStore.set({ name, value, ...options });
        } catch {
          /* ignored — non-writable context */
        }
      },
      remove(name: string, options: CookieOptions) {
        try {
          cookieStore.set({ name, value: "", ...options, maxAge: 0 });
        } catch {
          /* ignored — non-writable context */
        }
      },
    },
  });
}

/** Convenience: returns the current authenticated user or null. */
export async function getCurrentUser() {
  const client = await createSupabaseServerClient();
  if (!client) return null;
  const { data, error } = await client.auth.getUser();
  if (error || !data?.user) return null;
  return data.user;
}
