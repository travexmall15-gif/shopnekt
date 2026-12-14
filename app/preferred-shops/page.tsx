import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Icon } from "@/components/ui/icon";
import { EmptyState } from "@/components/ui/empty-state";
import { listPreferredShopsForUser } from "@/lib/repositories";
import { getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Preferred Shops",
  description: "Your favorite shops — quick access and bookmarks.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * Preferred Shops (PRD §6 Q) — buyer-only favorites, unique (buyer_id, shop_id).
 * Honest: no favorites are fabricated.
 */
export default async function PreferredShopsPage() {
  const user = await getCurrentUser();
  const result = await listPreferredShopsForUser();
  const shops = result.status === "ok" ? result.data : [];

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-content flex-col gap-4 px-4 py-5">
        <h1 className="text-2xl font-bold tracking-tight text-text">Preferred Shops</h1>

        {!user ? (
          <EmptyState
            icon={<Icon name="store" size={32} />}
            title="Sign in to see preferred shops"
            description="Your bookmarked shops appear here once you sign in."
            actionLabel="Sign in"
            href="/login"
          />
        ) : shops.length === 0 ? (
          <EmptyState
            icon={<Icon name="store" size={32} />}
            title={result.status === "unconfigured" ? "Preferred shops not available yet" : "No preferred shops yet"}
            description={
              result.status === "unconfigured"
                ? "Preferred shops appear once the Supabase backend is connected."
                : "Save shops you love by bookmarking them in the market."
            }
            actionLabel="Browse the market"
            href="/market"
          />
        ) : (
          <ul className="flex flex-col gap-2">
            {shops.map((shop) => (
              <li key={shop.id} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-white p-4 shadow-card">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-brand text-sm font-bold text-white">
                    {shop.shop_id.slice(0, 2).toUpperCase()}
                  </span>
                  <div>
                    <p className="truncate text-sm font-semibold text-text">Shop {shop.shop_id.slice(0, 8)}</p>
                    <p className="text-xs text-text-muted">Saved {new Date(shop.created_at).toLocaleDateString("en-TZ")}</p>
                  </div>
                </div>
                <Link href={`/shops/${shop.shop_id}`} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-brand-purple px-4 text-xs font-bold text-brand-purple hover:bg-brand-purple/10">
                  Open <Icon name="chevronRight" size={14} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </AppShell>
  );
}
