import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Icon } from "@/components/ui/icon";
import { PendingBackend } from "@/components/layout/pending-backend";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { getCurrentUser } from "@/lib/supabase/server";
import { signOut } from "@/lib/auth/actions";

export const metadata: Metadata = {
  title: "Settings",
  description: "Manage your account — security, language, notifications and preferences.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * Settings & Account Management (PRD §6 V) — private, self-only.
 * Personal data never leaks to public views.
 */
export default async function SettingsPage() {
  const user = await getCurrentUser();

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-content flex-col gap-5 px-4 py-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text">Settings</h1>
          <p className="mt-1 text-sm text-text-muted">Manage your account. Personal data is private.</p>
        </div>

        {!user ? (
          <PendingBackend
            title="Sign in to manage settings"
            description="Account settings are scoped to your profile. Sign in to continue."
            icon="settings"
            ctaLabel="Sign in"
            ctaHref="/login"
          />
        ) : (
          <>
            {/* Profile */}
            <Section title="Profile" icon="user">
              <Row label="Name" value={(user.user_metadata?.full_name as string | undefined) ?? user.email?.split("@")[0] ?? "—"} />
              <Row label="Email" value={user.email ?? "—"} mono />
              <Row label="Account created" value={user.created_at ? new Date(user.created_at).toLocaleDateString("en-TZ") : "—"} />
            </Section>

            {/* Language */}
            <Section title="Language" icon="settings">
              <p className="text-sm text-text-muted">Interface language — Arabic flips the layout to RTL. Unavailable locales fall back to English.</p>
              <LanguageSwitcher />
            </Section>

            {/* Security — honest pending */}
            <Section title="Security" icon="shield">
              <Row label="Password" value="Requires backend" />
              <Row label="Sessions" value="Requires backend" />
              <p className="text-xs text-text-muted">Re-auth + session management arrive with the backend. No fake sessions are shown.</p>
            </Section>

            {/* Preferences — honest pending */}
            <Section title="Notifications & preferences" icon="bell">
              <Row label="Push" value="Not available yet" />
              <Row label="Email" value="Not available yet" />
              <p className="text-xs text-text-muted">Critical alerts (orders, payments, approval, trial expiry) are never suppressible.</p>
            </Section>

            {/* Account actions */}
            <Section title="Account" icon="close">
              <form action={signOut}>
                <button
                  type="submit"
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-danger px-6 text-sm font-bold text-danger transition-colors hover:bg-danger/10"
                >
                  Sign out
                </button>
              </form>
              <div className="rounded-lg border border-dashed border-border bg-bg-subtle p-3 text-xs text-text-muted">
                Account deletion is available after the backend is connected — orders must be retained for legal/audit purposes.
              </div>
            </Section>
          </>
        )}

        <p className="text-center text-xs text-text-muted">
          <Link href="/profile" className="font-semibold text-brand-purple hover:underline">Back to profile</Link>
        </p>
      </div>
    </AppShell>
  );
}

function Section({ title, icon, children }: { title: string; icon: "user" | "shield" | "bell" | "close" | "settings"; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-white p-5 shadow-card">
      <div className="mb-3 flex items-center gap-2">
        <Icon name={icon} size={18} className="text-brand-purple" />
        <h2 className="text-base font-bold text-text">{title}</h2>
      </div>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-border pb-2 last:border-b-0 last:pb-0">
      <span className="text-sm text-text-muted">{label}</span>
      <span className={`text-sm text-text ${mono ? "font-mono text-xs" : ""}`}>{value}</span>
    </div>
  );
}
