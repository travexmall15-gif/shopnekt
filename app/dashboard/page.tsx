import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { getCurrentUser } from "@/lib/supabase/server";
import { listOrdersForUser } from "@/lib/repositories/orders";
import { formatTZS, formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Seller Dashboard",
  description: "Manage your shop, products, orders, subscription and payment details.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * Seller dashboard (PRD §6 R). Honest, session-aware overview.
 * Every section either reads live backend data or says honestly that the backend is required.
 */
export default async function DashboardPage() {
  const user = await getCurrentUser();

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-content flex-col gap-4 px-4 py-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-text">Seller Dashboard</h1>
            <p className="text-sm text-text-muted">Manage your shop, products, orders and subscription.</p>
          </div>
          <Link
            href="/start-selling"
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-gradient-brand px-5 text-sm font-bold text-white shadow-card transition-all hover:brightness-110"
          >
            <Icon name="plus" size={17} /> Sell
          </Link>
        </div>

        {!user ? (
          <div className="flex flex-col items-center gap-4 rounded-xl border border-border bg-white p-8 text-center shadow-card">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-brand/10 text-brand-purple">
              <Icon name="user" size={30} />
            </div>
            <div>
              <p className="text-base font-semibold text-text">Sign in to open your dashboard</p>
              <p className="mt-1 text-sm text-text-muted">Your shop, orders and subscription appear here after you sign in.</p>
            </div>
            <div className="flex flex-col gap-2.5 w-full max-w-xs">
              <Link href="/login" className="inline-flex h-12 w-full items-center justify-center rounded-full bg-gradient-brand px-6 text-sm font-bold text-white shadow-card">Sign in</Link>
              <Link href="/signup" className="inline-flex h-12 w-full items-center justify-center rounded-full border border-brand-purple px-6 text-sm font-bold text-brand-purple">Create account</Link>
            </div>
          </div>
        ) : (
          <DashboardBody userId={user.id} />
        )}
      </div>
    </AppShell>
  );
}

async function DashboardBody({ userId }: { userId: string }) {
  const ordersResult = await listOrdersForUser();
  const orders = ordersResult.status === "ok" ? ordersResult.data.slice(0, 5) : [];
  const orderCount = ordersResult.status === "ok" ? ordersResult.data.length : null;
  const pending = ordersResult.status === "ok" ? ordersResult.data.filter((o) => o.status === "pending_payment").length : null;

  return (
    <>
      {/* Overview cards */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <OverviewCard label="Orders" value={orderCount === null ? "—" : String(orderCount)} hint="all status" icon="package" />
        <OverviewCard label="Pending" value={pending === null ? "—" : String(pending)} hint="awaiting payment" icon="loader" />
        <OverviewCard label="Subscription" value="—" hint="pending approval" icon="shield" />
        <OverviewCard label="Products" value="—" hint="pending setup" icon="store" />
      </div>

      {/* Subscription & trial — honest pending state */}
      <section className="rounded-xl border border-border bg-white p-5 shadow-card">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-text">Subscription &amp; trial</h2>
            <p className="mt-0.5 text-sm text-text-muted">Billing has not started — your shop is not yet active.</p>
          </div>
          <Badge variant="neutral">Pending approval</Badge>
        </div>
        <div className="mt-3 rounded-lg border border-warning bg-warning/10 p-3 text-sm text-text">
          Subscription billing and the 2-month free trial are activated only after ShopNekt approval — see your onboarding flow.
        </div>
      </section>

      {/* Recent orders */}
      <section className="rounded-xl border border-border bg-white shadow-card">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="text-base font-bold text-text">Recent orders</h2>
          <Link href="/orders" className="text-xs font-semibold text-brand-purple hover:underline">View all</Link>
        </div>
        {orders.length === 0 ? (
          <div className="px-5 py-8 text-center">
            <Icon name="package" size={26} className="mx-auto text-text-muted" />
            <p className="mt-2 text-sm font-semibold text-text">
              {ordersResult.status === "unconfigured" ? "Connect the backend to see orders" : "No orders yet"}
            </p>
            <p className="mt-1 text-xs text-text-muted">
              {ordersResult.status === "unconfigured"
                ? "Orders arrive once the Supabase backend is connected."
                : "Orders will appear here as buyers check out."}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {orders.map((order) => (
              <li key={order.id}>
                <Link href={`/orders/${order.id}`} className="flex items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-bg-subtle">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-text">Order {order.id.slice(0, 8)}</p>
                    <p className="text-xs text-text-muted">{formatDate(order.created_at)} · {order.status.replace(/_/g, " ")}</p>
                  </div>
                  <span className="shrink-0 text-sm font-bold text-text">{formatTZS(order.total_amount)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Payment details + group-buy verification — honest pending states */}
      <section className="rounded-xl border border-border bg-white p-5 shadow-card">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-text">Payment details</h2>
            <p className="mt-0.5 text-sm text-text-muted">Your direct buyer-to-seller payment instructions and numbers.</p>
          </div>
        </div>
        <div className="mt-3 rounded-lg border border-dashed border-border bg-bg-subtle p-4 text-center text-sm text-text-muted">
          Payment details are managed in the backend once connected — ShopNekt does not process buyer purchases.
        </div>
      </section>

      <section className="rounded-xl border border-border bg-white p-5 shadow-card">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-text">Group Buy verification</h2>
            <p className="mt-0.5 text-sm text-text-muted">Queue of participants who marked &quot;I&apos;ve Paid&quot;.</p>
          </div>
        </div>
        <div className="mt-3 rounded-lg border border-dashed border-border bg-bg-subtle p-4 text-center text-sm text-text-muted">
          Seller verification activates with the backend — no participants will appear here yet.
        </div>
      </section>

      {/* Analytics */}
      <section className="rounded-xl border border-border bg-white p-5 shadow-card">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-text">Analytics</h2>
            <p className="mt-0.5 text-sm text-text-muted">Revenue, orders and products — once the backend is live.</p>
          </div>
          <Link href="/dashboard/analytics" className="text-xs font-semibold text-brand-purple hover:underline">Open analytics</Link>
        </div>
        <div className="mt-3 rounded-lg border border-dashed border-border bg-bg-subtle p-4 text-center text-sm text-text-muted">
          Analytics are not fabricated — they appear once real data flows in.
        </div>
      </section>

      <p className="text-center text-xs text-text-muted">Signed in as {userId.slice(0, 8)}… · owner dashboard actions audited once live.</p>
    </>
  );
}

function OverviewCard({ label, value, hint, icon }: { label: string; value: string; hint: string; icon: "package" | "shield" | "store" | "loader" }) {
  return (
    <div className="rounded-xl border border-border bg-white p-4 shadow-card">
      <div className="flex items-center gap-2">
        <Icon name={icon} size={18} className="text-brand-purple" />
        <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">{label}</p>
      </div>
      <p className="mt-2 text-2xl font-bold text-text">{value}</p>
      <p className="text-xs text-text-muted">{hint}</p>
    </div>
  );
}
