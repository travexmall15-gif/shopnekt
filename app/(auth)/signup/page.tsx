"use client";

import * as React from "react";
import Link from "next/link";
import { useActionState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { signUpWithPassword, type AuthActionState } from "@/lib/auth/actions";
import { useToast } from "@/components/providers/toast-provider";

const initialState: AuthActionState = { status: "idle" };

export default function SignupPage() {
  const { showToast } = useToast();
  const [state, formAction, pending] = useActionState(signUpWithPassword, initialState);

  React.useEffect(() => {
    if (state.status === "error") showToast("error", state.error);
    if (state.status === "success") showToast("success", "Check your inbox to confirm your email");
    if (state.status === "unconfigured") showToast("info", state.error);
  }, [state, showToast]);

  return (
    <AppShell showBottomNav={false}>
      <div className="mx-auto flex w-full max-w-content flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div className="mb-6 flex justify-center">
            <Logo showWordmark={false} size={56} />
          </div>
          <h1 className="text-center text-2xl font-bold text-text">Create your account</h1>
          <p className="mt-1 text-center text-sm text-text-muted">
            Start buying and selling on ShopNekt
          </p>

          <form action={formAction} className="mt-7 flex flex-col gap-4">
            <Input
              label="Full name"
              name="fullName"
              type="text"
              autoComplete="name"
              required
              error={state.status === "error" ? state.error : undefined}
            />
            <Input
              label="Email"
              name="email"
              type="email"
              autoComplete="email"
              required
            />
            <Input
              label="Password"
              name="password"
              type="password"
              autoComplete="new-password"
              hint="At least 8 characters, with a letter and a number"
              required
            />
            <label className="flex items-start gap-2 text-sm text-text-muted">
              <input
                type="checkbox"
                name="acceptTerms"
                required
                className="mt-0.5 h-4 w-4 rounded border-border accent-brand-pink"
              />
              <span>
                I accept the{" "}
                <Link href="/terms" className="font-semibold text-brand-purple hover:underline">
                  Terms of Service
                </Link>{" "}
                and {" "}
                <Link href="/privacy" className="font-semibold text-brand-purple hover:underline">
                  Privacy Policy
                </Link>
              </span>
            </label>
            <Button type="submit" loading={pending} fullWidth size="lg">
              Create account
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-text-muted">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-brand-purple hover:underline">
              Sign in
            </Link>
          </p>

          {state.status === "unconfigured" && (
            <p role="alert" className="mt-4 rounded-lg border border-warning bg-warning/10 p-3 text-center text-sm text-text">
              Authentication is not configured yet — set the Supabase environment variables
              (see <code>.env.example</code>) and redeploy.
            </p>
          )}
        </div>
      </div>
    </AppShell>
  );
}
