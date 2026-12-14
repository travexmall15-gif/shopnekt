"use client";

import * as React from "react";
import Link from "next/link";
import { useActionState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { signInWithPassword, type AuthActionState } from "@/lib/auth/actions";
import { useToast } from "@/components/providers/toast-provider";

const initialState: AuthActionState = { status: "idle" };

export default function LoginPage() {
  const { showToast } = useToast();
  const [state, formAction, pending] = useActionState(signInWithPassword, initialState);

  React.useEffect(() => {
    if (state.status === "error") showToast("error", state.error);
    if (state.status === "unconfigured") showToast("info", state.error);
  }, [state, showToast]);

  return (
    <AppShell showBottomNav={false}>
      <div className="mx-auto flex w-full max-w-content flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div className="mb-6 flex justify-center">
            <Logo showWordmark={false} size={56} />
          </div>
          <h1 className="text-center text-2xl font-bold text-text">Welcome back</h1>
          <p className="mt-1 text-center text-sm text-text-muted">
            Sign in to your ShopNekt account
          </p>

          <form action={formAction} className="mt-7 flex flex-col gap-4">
            <Input
              label="Email"
              name="email"
              type="email"
              autoComplete="email"
              required
              error={state.status === "error" ? state.error : undefined}
            />
            <Input
              label="Password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
            <Button type="submit" loading={pending} fullWidth size="lg">
              Sign in
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-text-muted">
            New to ShopNekt?{" "}
            <Link href="/signup" className="font-semibold text-brand-purple hover:underline">
              Create an account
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
