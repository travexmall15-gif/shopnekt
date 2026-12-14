import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { Icon } from "@/components/ui/icon";
import { PendingBackend } from "@/components/layout/pending-backend";
import { getOrderById } from "@/lib/repositories";
import { formatTZS, formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Order",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * Order detail (PRD §6 N) — external payment, status ≠ payment confirmation.
 */
export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await getOrderById(id);

  if (result.status === "unconfigured") {
    return (
      <AppShell>
        <div className="mx-auto w-full max-w-content px-4 py-10">
          <PendingBackend
            title="Order not available"
            description="Order details render once the Supabase backend is connected."
            icon="package"
            ctaLabel="Back to orders"
            ctaHref="/orders"
          />
        </div>
      </AppShell>
    );
  }

  if (result.status === "error" || !result.data) {
    notFound();
  }

  const order = result.data;

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-content flex-col gap-4 px-4 py-6">
        <Link href="/orders" className="inline-flex items-center gap-2 text-sm font-semibold text-text-muted hover:text-brand-purple">
          <Icon name="back" size={18} /> All orders
        </Link>

        <div className="rounded-2xl border border-border bg-white p-6 shadow-card">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-purple">Order</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-text">{order.id.slice(0, 8)}</h1>
          <p className="mt-1 text-sm text-text-muted">{formatDate(order.created_at)}</p>
          <dl className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Detail label="Status" value={order.status.replace(/_/g, " ")} />
            <Detail label="Payment confirmation" value={order.payment_confirmation_status.replace(/_/g, " ")} />
            <Detail label="Total" value={formatTZS(order.total_amount)} />
            <Detail label="Payment reference" value={order.payment_reference ?? "—"} />
          </dl>
        </div>

        <div className="rounded-xl border border-border bg-white p-5 shadow-card">
          <h2 className="text-base font-bold text-text">Payment instructions</h2>
          <p className="mt-1 text-sm text-text-muted">
            ShopNekt does not process buyer payments. You pay the seller directly using the seller&apos;s
            payment instructions — after paying, submit &quot;I&apos;ve Paid&quot;. The seller verifies manually.
          </p>
        </div>
      </div>
    </AppShell>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-text capitalize">{value}</dd>
    </div>
  );
}
