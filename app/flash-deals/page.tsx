import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Icon } from "@/components/ui/icon";
import { EmptyState } from "@/components/ui/empty-state";
import { listActiveFlashDeals } from "@/lib/repositories";

export const metadata: Metadata = {
  title: "Flash Deals",
  description: "Time-limited discounts from real shops on ShopNekt.",
};

export const dynamic = "force-dynamic";

/**
 * Flash Deals — aggregation page (PRD §6 L).
 * Only active deals render; expired/sold-out deals are never shown.
 * Atomic claim is enforced server-side (see Database Design §8) — never client-side.
 */
export default async function FlashDealsPage() {
  const result = await listActiveFlashDeals();
  const deals = result.status === "ok" ? result.data : [];

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-content flex-col gap-4 px-4 py-5">
        <div className="flex items-center justify-between">
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-text">
            Flash Deals
            <Icon name="flash" size={24} className="text-brand-pink" />
          </h1>
          <Link
            href="/market"
            className="text-sm font-semibold text-text-muted transition-colors hover:text-brand-pink"
          >
            View All
          </Link>
        </div>

        {deals.length === 0 ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="col-span-2 md:col-span-4">
              <EmptyState
                icon={<Icon name="flash" size={32} />}
                title="No flash deals today"
                description="Flash deals are posted by verified shops with real TZS savings. Real deals appear here once the backend is connected."
                actionLabel="Browse the market"
                href="/market"
              />
            </div>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {deals.map((deal) => (
              <li key={deal.id} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-white p-4 shadow-card">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-pink/10 text-brand-pink">
                    <Icon name="flash" size={20} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-text">{deal.discount_percent}% off</p>
                    <p className="text-xs text-text-muted">
                      Claim {Math.max(0, deal.cap - deal.claimed)} of {deal.cap} remaining
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-brand-pink px-3 py-1 text-xs font-bold text-white">
                  -{deal.discount_percent}%
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </AppShell>
  );
}
