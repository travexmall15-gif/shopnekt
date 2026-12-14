import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { safeRedirectPath } from "@/lib/auth/redirect";

/**
 * Auth callback — handles email confirmation / magic-link redirects.
 * Exchanges the code for a session, then forwards to a validated same-origin
 * destination (default "/").
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next");

  // Validate the redirect target up front — malicious or external targets
  // can never reach the redirect below.
  const target = safeRedirectPath(next, origin);

  if (code) {
    const client = await createSupabaseServerClient();
    if (client) {
      const { error } = await client.auth.exchangeCodeForSession(code);
      if (!error) {
        return NextResponse.redirect(new URL(target, origin));
      }
    }
  }

  return NextResponse.redirect(new URL("/login", origin));
}
