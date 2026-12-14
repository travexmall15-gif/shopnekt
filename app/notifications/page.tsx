import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { Icon } from "@/components/ui/icon";
import { EmptyState } from "@/components/ui/empty-state";
import { listNotificationsForUser } from "@/lib/repositories";
import { getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Notifications",
  description: "Order updates, group-buy invites and deal alerts.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * Notifications center (PRD §6 P) — honest, session-aware.
 * Critical alerts (orders, approval, trial expiry, payments) are never suppressible.
 */
export default async function NotificationsPage() {
  const user = await getCurrentUser();
  const result = await listNotificationsForUser();
  const notifications = result.status === "ok" ? result.data : [];

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-content flex-col gap-4 px-4 py-5">
        <h1 className="text-2xl font-bold tracking-tight text-text">Notifications</h1>

        {!user ? (
          <EmptyState
            icon={<Icon name="bell" size={32} />}
            title="Sign in to view notifications"
            description="Order updates, approvals and deal alerts appear here once you sign in."
            actionLabel="Sign in"
            href="/login"
          />
        ) : notifications.length === 0 ? (
          <EmptyState
            icon={<Icon name="bell" size={32} />}
            title={result.status === "unconfigured" ? "Notifications not available yet" : "No notifications yet"}
            description={
              result.status === "unconfigured"
                ? "Notifications appear once the Supabase backend is connected."
                : "Order updates, group-buy invites and deal alerts appear here."
            }
            actionLabel="Back to home"
            href="/"
          />
        ) : (
          <ul className="flex flex-col gap-2" aria-label="Notifications">
            {notifications.map((n) => (
              <li
                key={n.id}
                className={`flex items-center gap-3 rounded-xl border bg-white p-4 shadow-card ${n.read ? "border-border" : "border-brand-pink/30"}`}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-purple/10 text-brand-purple">
                  <Icon name="bell" size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-text">{n.type.replace(/_/g, " ")}</p>
                  <p className="text-xs text-text-muted">{new Date(n.created_at).toLocaleString("en-TZ")}</p>
                </div>
                {!n.read && <span className="h-2 w-2 shrink-0 rounded-full bg-brand-pink" aria-label="Unread" />}
              </li>
            ))}
          </ul>
        )}
      </div>
    </AppShell>
  );
}
