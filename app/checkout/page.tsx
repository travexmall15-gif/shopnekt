import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { PendingBackend } from "@/components/layout/pending-backend";
import { getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Checkout",
  description: "External buyer-to-seller payment — ShopNekt does not process payments in V1.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * Checkout foundation (PRD §6 N).
 * ShopNekt does NOT process buyer purchase payments in V1 — this is the honest
 * checkout flow: order display → seller payment instructions → direct payment →
 * buyer submits confirmation → seller verifies. Never a fake payment step.
 */
export default async function CheckoutPage() {
  const user = await getCurrentUser();

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-content flex-col gap-4 px-4 py-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text">Checkout</h1>
          <p className="mt-1 text-sm text-text-muted">How your order is paid — directly, between you and the seller.</p>
        </div>

        <div className="rounded-2xl border border-border bg-white p-6 shadow-card">
          <h2 className="text-base font-bold text-text">How checkout works in V1</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-text-muted">
            <li>You select a product from a shop.</li>
            <li>ShopNekt displays the seller&apos;s payment instructions and number.</li>
            <li>You pay the seller directly — Lipa Namba, Mobile Money, bank transfer.</li>
            <li>You submit payment confirmation / reference information.</li>
            <li>The seller manually verifies receipt and updates payment status.</li>
            <li>Fulfillment follows — no ShopNekt wallet, escrow or fund holding.</li>
          </ol>
          <p className="mt-4 rounded-lg border border-border bg-bg-subtle p-3 text-xs text-text-muted">
            ShopNekt never touches your money. Subscription billing (separate) is handled separately from buyer purchases.
          </p>
        </div>

        {!user ? (
          <PendingBackend
            title="Sign in to check out"
            description="A real checkout requires an authenticated buyer and a live backend. Sign in, then add a product to start."
            icon="shop"
            ctaLabel="Sign in"
            ctaHref="/login"
          />
        ) : (
          <PendingBackend
            title="Checkout awaits the backend"
            description="Once the backend is connected, you will enter this flow from a live product. No payment will be simulated."
            icon="shop"
            ctaLabel="Browse the market"
            ctaHref="/market"
          />
        )}

        <p className="text-center text-xs text-text-muted">
          <Link href="/orders" className="font-semibold text-brand-purple hover:underline">View orders</Link>
        </p>
      </div>
    </AppShell>
  );
}
