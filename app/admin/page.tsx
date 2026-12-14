import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { Icon } from "@/components/ui/icon";
import { PendingBackend } from "@/components/layout/pending-backend";
import { getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  description: "Platform governance — approvals, moderation and audit.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * Admin dashboard (PRD §6 S) — honestly scoped.
 * V1 has NO admin accounts provisioned (backend owner-gated). Every action is
 * audited server-side; the activation state can only be set by the server.
 */
export default async function AdminPage() {
  const user = await getCurrentUser();

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-content flex-col gap-4 px-4 py-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-brand text-white">
            <Icon name="shield" size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-text">Admin Dashboard</h1>
            <p className="text-sm text-text-muted">Approvals, moderation and audit — server-only.</p>
          </div>
        </div>

        {!user ? (
          <PendingBackend
            title="Sign in to administer"
            description="Admin access requires an authenticated admin account. No admin role is inferred here."
            icon="shield"
            ctaLabel="Sign in"
            ctaHref="/login"
          />
        ) : (
          <>
            <PendingBackend
              title="Admin powers await the backend"
              description="Admin approval queues, user/store management, moderation and audit logs require the Supabase backend and a provisioned admin role. Nothing is shown here that the server cannot verify."
              icon="shield"
              ctaLabel="Back to home"
              ctaHref="/"
            />
            <div className="grid gap-3 md:grid-cols-2">
              <AdminCard label="Seller approvals" hint="pending seller applications" />
              <AdminCard label="Content moderation" hint="flagged posts and profiles" />
              <AdminCard label="Brand validation" hint="pending brand showcases" />
              <AdminCard label="Audit log viewer" hint="immutable, append-only" />
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}

function AdminCard({ label, hint }: { label: string; hint: string }) {
  return (
    <div className="rounded-xl border border-border bg-white p-5 shadow-card">
      <h2 className="text-sm font-semibold text-text">{label}</h2>
      <p className="mt-1 text-xs text-text-muted">{hint}</p>
      <p className="mt-3 rounded-lg border border-dashed border-border bg-bg-subtle px-3 py-2 text-xs text-text-muted">
        Unavailable until backend + admin role are provisioned
      </p>
    </div>
  );
}
