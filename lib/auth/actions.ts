"use server";

/**
 * Auth server actions — sign-in, sign-up, sign-out.
 *
 * These run on the server with the request's Supabase session.
 * They NEVER create accounts, grant roles, or bypass RLS/authorization.
 * All inputs are re-validated with the shared schemas.
 *
 * Error handling: raw Supabase SDK error text is never returned to the
 * client. Stable, user-facing messages are returned; the raw error is logged
 * server-side only (see `logAuthDiagnostics`).
 */
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { signInSchema, signUpSchema, type SignInInput } from "@/lib/validation";
import { getConfiguredSiteUrl } from "@/lib/site";

export type AuthActionState =
  | { status: "idle"; error?: undefined }
  | { status: "unconfigured"; error: string }
  | { status: "error"; error: string }
  | { status: "success"; error?: undefined };

/** Server-side diagnostics — never returned to the client. */
function logAuthDiagnostics(scope: string, error: unknown): void {
  try {
    console.error(`[auth:${scope}]`, error);
  } catch {
    /* logging must never crash the action */
  }
}

/** Stable sign-in messages — no raw SDK text, no extra-leaking detail. */
function mapSignInError(error: { code?: string; message?: string }): string {
  switch (error.code) {
    case "email_not_confirmed":
      return "Please confirm your email address first. Check your inbox, then try again.";
    case "over_request_rate_limit":
      return "Too many attempts — please try again shortly.";
    default:
      // invalid_credentials and everything else — deliberately generic.
      return "Invalid email or password.";
  }
}

/** Stable sign-up messages — no raw SDK text, no extra-leaking detail. */
function mapSignUpError(error: { code?: string; message?: string }): string {
  switch (error.code) {
    case "user_already_exists":
    case "email_exists":
      return "An account with this email already exists.";
    case "weak_password":
      return "Password is too weak. Use at least 8 characters with letters and numbers.";
    case "over_request_rate_limit":
      return "Too many attempts — please try again shortly.";
    default:
      return "Unable to create your account right now. Please try again.";
  }
}

export async function signInWithPassword(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const raw = { email: formData.get("email"), password: formData.get("password") };
  const parsed = signInSchema.safeParse(raw);
  if (!parsed.success) {
    return { status: "error", error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const client = await createSupabaseServerClient();
  if (!client) {
    return {
      status: "unconfigured",
      error:
        "Authentication is not configured yet — set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    };
  }

  const { error } = await client.auth.signInWithPassword(parsed.data as SignInInput);
  if (error) {
    logAuthDiagnostics("sign-in", error);
    return { status: "error", error: mapSignInError(error) };
  }

  redirect("/");
}

export async function signUpWithPassword(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const raw = {
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
    acceptTerms: formData.get("acceptTerms") === "on",
  };
  const parsed = signUpSchema.safeParse(raw);
  if (!parsed.success) {
    return { status: "error", error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  // Site URL must be configured before any email-confirmation flow is
  // triggered — otherwise redirects would silently point at a hardcoded
  // default domain. Fail loudly with a clear configuration error.
  const siteUrl = getConfiguredSiteUrl();
  if (!siteUrl) {
    return {
      status: "unconfigured",
      error:
        "Site URL is not configured — set NEXT_PUBLIC_SITE_URL (e.g. https://app.example.com) and redeploy.",
    };
  }

  const client = await createSupabaseServerClient();
  if (!client) {
    return {
      status: "unconfigured",
      error:
        "Authentication is not configured yet — set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    };
  }

  const { data, error } = await client.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.fullName },
      emailRedirectTo: new URL("/auth/callback", siteUrl).toString(),
    },
  });
  if (error) {
    logAuthDiagnostics("sign-up", error);
    return { status: "error", error: mapSignUpError(error) };
  }

  // Supabase returns an empty session when email confirmation is required.
  if (data.session) {
    redirect("/");
  }
  return { status: "success" };
}

export async function signOut(): Promise<void> {
  const client = await createSupabaseServerClient();
  if (client) {
    await client.auth.signOut();
  }
  redirect("/login");
}
