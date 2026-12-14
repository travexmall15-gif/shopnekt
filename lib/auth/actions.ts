"use server";

/**
 * Auth server actions — sign-in, sign-up, sign-out.
 *
 * These run on the server with the request's Supabase session.
 * They NEVER create accounts, grant roles, or bypass RLS/authorization.
 * All inputs are re-validated with the shared schemas.
 */
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { signInSchema, signUpSchema, type SignInInput } from "@/lib/validation";

export type AuthActionState =
  | { status: "idle"; error?: undefined }
  | { status: "unconfigured"; error: string }
  | { status: "error"; error: string }
  | { status: "success"; error?: undefined };

export async function signInWithPassword(_prev: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const raw = { email: formData.get("email"), password: formData.get("password") };
  const parsed = signInSchema.safeParse(raw);
  if (!parsed.success) {
    return { status: "error", error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const client = await createSupabaseServerClient();
  if (!client) {
    return {
      status: "unconfigured",
      error: "Authentication is not configured yet — set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    };
  }

  const { error } = await client.auth.signInWithPassword(parsed.data as SignInInput);
  if (error) {
    return { status: "error", error: error.message };
  }

  redirect("/");
}

export async function signUpWithPassword(_prev: AuthActionState, formData: FormData): Promise<AuthActionState> {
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

  const client = await createSupabaseServerClient();
  if (!client) {
    return {
      status: "unconfigured",
      error: "Authentication is not configured yet — set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    };
  }

  const { data, error } = await client.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.fullName },
      emailRedirectTo: new URL("/auth/callback", process.env.NEXT_PUBLIC_SITE_URL ?? "https://shopnekt.vercel.app").toString(),
    },
  });
  if (error) {
    return { status: "error", error: error.message };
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
