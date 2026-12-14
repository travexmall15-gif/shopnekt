import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Icon } from "@/components/ui/icon";
import { getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Start Selling",
  description: "Choose your path — sell products or offer services on ShopNekt.",
};

/**
 * Seller onboarding path selector (PRD §6 C).
 * Honest flow: requires auth → path → legal acceptance → registration.
 * Never accepts users into the flow without an account.
 */
export default async function StartSellingPage() {
  const user = await getCurrentUser();

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-content flex-col gap-6 px-4 py-10">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text md:text-3xl">Start Selling on ShopNekt</h1>
          <p className="mt-2 max-w-xl text-text-muted">
            Choose how you want to sell. The flow requires an account and legal acceptance
            before anything goes live.
          </p>
        </div>

        {!user ? (
          <div className="flex flex-col items-center gap-4 rounded-xl border border-border bg-white p-8 text-center shadow-card">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-brand/10 text-brand-purple">
              <Icon name="user" size={30} />
            </div>
            <div>
              <p className="text-base font-semibold text-text">Sign in to start selling</p>
              <p className="mx-auto mt-1 max-w-md text-sm text-text-muted">
                Create an account to open a shop or offer services. Your registration is then
                reviewed by ShopNekt before anything goes public.
              </p>
            </div>
            <div className="flex w-full max-w-xs flex-col gap-3">
              <Link
                href="/signup"
                className="inline-flex h-12 w-full items-center justify-center rounded-full bg-gradient-brand px-6 text-sm font-bold text-white shadow-card transition-all hover:brightness-110"
              >
                Create an account
              </Link>
              <Link
                href="/login"
                className="inline-flex h-12 w-full items-center justify-center rounded-full border border-brand-purple px-6 text-sm font-bold text-brand-purple transition-colors hover:bg-brand-purple/10"
              >
                Sign in
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            <Link
              href="/onboarding/products"
              className="group flex flex-col gap-4 rounded-2xl border border-border bg-white p-6 shadow-card transition-all hover:shadow-elevated"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-brand text-white">
                <Icon name="shop" size={26} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-text">Sell Products</h2>
                <p className="mt-1 text-sm text-text-muted">
                  Open a product shop — business details, store template, products, categories and location.
                </p>
              </div>
              <span className="mt-auto inline-flex h-11 items-center gap-2 self-start rounded-full bg-gradient-brand px-5 text-sm font-bold text-white transition-all group-hover:brightness-110">
                Sell products <Icon name="forward" size={16} />
              </span>
            </Link>

            <Link
              href="/onboarding/services"
              className="group flex flex-col gap-4 rounded-2xl border border-border bg-white p-6 shadow-card transition-all hover:shadow-elevated"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-brand text-white">
                <Icon name="location" size={26} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-text">Offer Services</h2>
                <p className="mt-1 text-sm text-text-muted">
                  Register a service provider profile — category, hours, pricing, contacts and location.
                </p>
              </div>
              <span className="mt-auto inline-flex h-11 items-center gap-2 self-start rounded-full bg-gradient-brand px-5 text-sm font-bold text-white transition-all group-hover:brightness-110">
                Offer services <Icon name="forward" size={16} />
              </span>
            </Link>
          </div>
        )}

        <p className="text-center text-xs text-text-muted">
          Not sure? Read the <Link href="/terms" className="font-semibold text-brand-purple hover:underline">terms</Link> first.
        </p>
      </div>
    </AppShell>
  );
}
