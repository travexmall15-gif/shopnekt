import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { Icon } from "@/components/ui/icon";
import { PendingBackend } from "@/components/layout/pending-backend";
import { getGroupBuyById } from "@/lib/repositories";
import { formatTZS } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Group Buy",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * Group Buy detail (PRD §6 M) — honest detail view.
 * Joining does not constitute payment; seller verifies manually.
 */
export default async function GroupBuyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await getGroupBuyById(id);

  if (result.status === "unconfigured") {
    return (
      <AppShell>
        <div className="mx-auto w-full max-w-content px-4 py-10">
          <PendingBackend
            title="Group buy not available"
            description="Group buy details render once the backend is connected."
            icon="group"
            ctaLabel="Back to group buys"
            ctaHref="/group-buy"
          />
        </div>
      </AppShell>
    );
  }

  if (result.status === "error" || !result.data) {
    notFound();
  }

  const group = result.data;
  const people = group.current_people;
  const target = group.target_people;
  const remaining = Math.max(0, target - people);
  const pct = Math.min(100, Math.round((people / target) * 100));

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-content flex-col gap-4 px-4 py-6">
        <Link href="/group-buy" className="inline-flex items-center gap-2 text-sm font-semibold text-text-muted hover:text-brand-purple">
          <Icon name="back" size={18} /> All group buys
        </Link>
        <div className="rounded-2xl border border-border bg-white p-6 shadow-card">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-purple">Group Buy</p>
          <h1 className="mt-1 text-xl font-bold text-text">Group buy · {group.id.slice(0, 8)}</h1>
          <p className="mt-2 text-2xl font-bold text-text">{formatTZS(group.group_price)} <span className="text-base font-semibold text-text-muted">per group price</span></p>

          <div className="mt-5">
            <div className="flex items-baseline justify-between text-xs font-medium text-text-muted">
              <span><span className="font-bold text-text">{people}</span> joined</span>
              <span>of {target}</span>
            </div>
            <div role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-bg-subtle">
              <div className="h-full rounded-full bg-gradient-brand transition-[width]" style={{ width: `${pct}%` }} />
            </div>
            <p className="mt-1.5 text-xs text-text-muted">{remaining} more {remaining === 1 ? "person" : "people"} to go</p>
          </div>

          <div className="mt-5 rounded-lg border border-border bg-bg-subtle p-4 text-sm text-text">
            <p className="font-semibold text-text">How to join</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-text-muted">
              <li>Join the group (no payment yet).</li>
              <li>Follow the seller&apos;s payment instructions directly.</li>
              <li>Submit &quot;I&apos;ve Paid&quot; — the seller verifies manually.</li>
            </ol>
          </div>

          <div className="mt-5 rounded-lg border border-dashed border-border p-4 text-center text-sm text-text-muted">
            Joining is handled by the backend once connected — no participants are fabricated.
          </div>
        </div>
      </div>
    </AppShell>
  );
}
