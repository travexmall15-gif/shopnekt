import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Icon } from "@/components/ui/icon";
import { PendingBackend } from "@/components/layout/pending-backend";
import { getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Seller Analytics",
  description: "Revenue, orders and products — once the backend is connected.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * Seller analytics (PRD §6 R).
 * Honest: no metrics are fabricated. This page renders the shape of the analytics
 * view and clearly states which sections await the backend integration phase.
 */
export default async function AnalyticsPage() {
  const user = await getCurrentUser();

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-content flex-col gap-4 px-4 py-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-text">Seller Analytics</h1>
            <p className="text-sm text-text-muted">Your real numbers — only once live.</p>
          </div>
          <Link href="/dashboard" className="text-sm font-semibold text-brand-purple hover:underline">Dashboard</Link>
        </div>

        {!user ? (
          <PendingBackend
            title="Sign in to see your analytics"
            description="Analytics are scoped to your seller account. Sign in once the backend is connected."
            icon="package"
            ctaLabel="Sign in"
            ctaHref="/login"
          />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <MetricCard label="Revenue" hint="TZS" />
              <MetricCard label="Orders" hint="all-time" />
              <MetricCard label="Products" hint="active" />
              <MetricCard label="Payments" hint="verified" />
            </div>

            <div className="rounded-xl border border-border bg-white p-5 shadow-card">
              <h2 className="text-base font-bold text-text">Revenue chart</h2>
              <p className="mt-0.5 text-sm text-text-muted">The chart renders real revenue only — no simulated trend.</p>
              <div className="mt-3 flex h-40 items-center justify-center rounded-lg border border-dashed border-border bg-bg-subtle">
                <Icon name="loader" size={28} className="text-text-muted" />
              </div>
            </div>

            <PendingBackend
              title="Analytics await the backend"
              description="Once the Supabase backend is connected, real revenue, order and product metrics will render here. Until then, this page shows no fabricated numbers."
              icon="loader"
              ctaLabel="Back to dashboard"
              ctaHref="/dashboard"
            />
          </>
        )}
      </div>
    </AppShell>
  );
}

function MetricCard({ label, hint }: { label: string; hint: string }) {
  return (
    <div className="rounded-xl border border-border bg-white p-4 shadow-card">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">{label}</p>
      <p className="mt-2 text-2xl font-bold text-text">—</p>
      <p className="text-xs text-text-muted">{hint}</p>
    </div>
  );
}
