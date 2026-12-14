import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Icon } from "@/components/ui/icon";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = {
  title: "Flash Deals",
  description: "Time-limited discounts from real shops on ShopNekt.",
};

export default function FlashDealsPage() {
  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-content flex-col gap-4 px-4 py-5">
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

        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="col-span-2 md:col-span-4">
            <EmptyState
              icon={<Icon name="flash" size={32} />}
              title="No flash deals today"
              description="Flash deals are posted by verified shops with real TZS savings. Real deals will appear here."
              actionLabel="Browse the market"
              href="/market"
            />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
