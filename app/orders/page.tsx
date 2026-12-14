import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Icon } from "@/components/ui/icon";
import { EmptyState } from "@/components/ui/empty-state";
import { listOrdersForUser } from "@/lib/repositories";
import { getCurrentUser } from "@/lib/supabase/server";
import { formatTZS, formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Orders",
  description: "Your orders — external buyer-to-seller payments.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * Orders list (PRD §6 N) — external buyer-to-seller payments.
 * Order status and payment confirmation status remain separate.
 */
export default async function OrdersPage() {
  const user = await getCurrentUser();
  const result = await listOrdersForUser();
  const orders = result.status === "ok" ? result.data : [];

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-content flex-col gap-4 px-4 py-5">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-text">Orders</h1>
          <Link href="/checkout" className="inline-flex h-11 items-center gap-2 rounded-full bg-gradient-brand px-5 text-sm font-bold text-white shadow-card transition-all hover:brightness-110">
            <Icon name="shop" size={16} /> Checkout
          </Link>
        </div>

        {!user ? (
          <EmptyState
            icon={<Icon name="package" size={32} />}
            title="Sign in to view orders"
            description="Your orders appear here once you sign in."
            actionLabel="Sign in"
            href="/login"
          />
        ) : orders.length === 0 ? (
          <EmptyState
            icon={<Icon name="package" size={32} />}
            title={result.status === "unconfigured" ? "Orders not available yet" : "No orders yet"}
            description={
              result.status === "unconfigured"
                ? "Orders appear once the Supabase backend is connected. ShopNekt does not process buyer payments in V1."
                : "Orders appear here as you check out."
            }
            actionLabel="Start shopping"
            href="/market"
          />
        ) : (
          <ul className="flex flex-col gap-3">
            {orders.map((order) => (
              <li key={order.id}>
                <Link href={`/orders/${order.id}`} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-white p-4 shadow-card transition-colors hover:bg-bg-subtle">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-text">Order {order.id.slice(0, 8)}</p>
                    <p className="mt-0.5 text-xs text-text-muted">
                      {formatDate(order.created_at)} · {order.status.replace(/_/g, " ")} · payment {order.payment_confirmation_status.replace(/_/g, " ")}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-bold text-text">{formatTZS(order.total_amount)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </AppShell>
  );
}
