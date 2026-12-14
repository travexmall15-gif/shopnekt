import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Icon } from "@/components/ui/icon";
import { EmptyState } from "@/components/ui/empty-state";
import { GroupBuyCard } from "@/components/ui/group-buy-card";
import { listOpenGroupBuys } from "@/lib/repositories";

export const metadata: Metadata = {
  title: "Group Buy",
  description: "Collective purchasing — join a group, follow the seller's payment instructions, seller verifies.",
};

export const dynamic = "force-dynamic";

/**
 * Group Buy aggregation page (PRD §6 M).
 * Honest: joining does NOT constitute payment. People count is derived (unique buyers).
 * No fake cards are shown.
 */
export default async function GroupBuyPage() {
  const result = await listOpenGroupBuys();
  const groups = result.status === "ok" ? result.data : [];

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-content flex-col gap-4 px-4 py-5">
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-text">
          Group Buy
          <Icon name="group" size={24} className="text-brand-purple" />
        </h1>

        <p className="rounded-lg border border-border bg-bg-subtle p-3 text-xs text-text-muted">
          Joining a group buy does NOT commit you to payment. You follow the seller&apos;s payment
          instructions, then submit &quot;I&apos;ve Paid&quot; — the seller verifies manually. No escrow, no auto-settlement.
        </p>

        {groups.length === 0 ? (
          <EmptyState
            icon={<Icon name="group" size={32} />}
            title="No group buys yet"
            description="Sellers post group buys at deeper discounts — they appear here once the first shop goes live."
            actionLabel="Browse the market"
            href="/market"
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {groups.map((group) => (
              <Link key={group.id} href={`/group-buy/${group.id}`} className="block">
                <GroupBuyCard
                  group={{
                    id: group.id,
                    title: `Group buy · ${group.id.slice(0, 8)}`,
                    price_tzs: group.group_price,
                    groupPrice_tzs: group.group_price,
                    joined: group.current_people,
                    target: group.target_people,
                    status: "filling",
                  }}
                />
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
