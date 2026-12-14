/**
 * Middleware-side Supabase client — refreshes auth cookies on every request.
 * Called from the root middleware.ts. Not imported by app code directly.
 *
 * Public routes are not forced behind auth here (per the product design);
 * the middleware exists to keep session cookies fresh (token refresh).
 */
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./config";

export async function updateSessionMiddleware(request: NextRequest) {
  const response = NextResponse.next({ request });

  // Not configured — pass through unchanged (graceful degradation)
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return response;

  const client = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      get(name: string) {
        const value = request.cookies.get(name)?.value;
        return value;
      },
      set(name: string, value: string, options: CookieOptions) {
        request.cookies.set({ name, value });
        response.cookies.set({ name, value, ...options });
      },
      remove(name: string, options: CookieOptions) {
        request.cookies.set({ name, value: "" });
        response.cookies.set({ name, value: "", ...options });
      },
    },
  });

  // Refresh the session if needed — this is the documented pattern.
  await client.auth.getUser();

  return response;
}
