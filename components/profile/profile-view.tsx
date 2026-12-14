import * as React from "react";
import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";

/**
 * ProfileView — the session-dependent body of the Profile page.
 *
 * Pure presentational (no server-only imports) so signed-in and signed-out
 * states are unit-testable. The sign-out form is passed in as a `signOutForm`
 * slot so the page keeps control of the server action.
 */
export interface ProfileUser {
  email?: string | null;
  user_metadata?: { full_name?: string | null } | null;
}

export function ProfileView({
  user,
  signOutForm,
}: {
  user: ProfileUser | null;
  signOutForm?: React.ReactNode;
}) {
  const name =
    (user?.user_metadata?.full_name as string | undefined) ?? user?.email?.split("@")[0] ?? null;
  const email = user?.email ?? null;
  const initials = name ? name.split(/\s+/).map((p) => p[0]).join("").slice(0, 2).toUpperCase() : null;

  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-4 px-4 py-5">
      {/* Header */}
      <div className="flex items-center gap-4 rounded-xl border border-border bg-white p-5 shadow-card">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-brand text-white">
          {initials ? (
            <span className="text-lg font-bold">{initials}</span>
          ) : (
            <Icon name="profile" size={30} />
          )}
        </span>
        <div className="min-w-0">
          <h1 className="text-lg font-bold text-text">
            {user ? (name ?? "Your profile") : "Sign in to your account"}
          </h1>
          <p className="truncate text-sm text-text-muted">
            {user ? (email ?? "") : "Create an account or sign in to manage your shop"}
          </p>
        </div>
      </div>

      {user ? (
        <>
          {/* COMMUNICATION */}
          <Section>
            <Row icon="ai" label="360 AI — Assistant" href="/ai" />
            <Row icon="chat" label="Messages" href="/messages" />
          </Section>

          {/* SHOP & ORDERS */}
          <Section title="Shop & orders">
            <Row icon="store" label="Seller Dashboard" href="/dashboard" />
            <Row icon="package" label="Orders" href="/orders" />
            <Row icon="save" label="Preferred Shops" href="/preferred-shops" />
          </Section>

          {/* ACCOUNT & APP */}
          <Section title="Account & app">
            <Row icon="settings" label="Settings" href="/settings" />
            {signOutForm ? (
              <li className="border-t border-border last:border-b-0">{signOutForm}</li>
            ) : null}
          </Section>
        </>
      ) : (
        <div className="flex flex-col items-center gap-4 rounded-xl border border-border bg-white p-6 text-center shadow-card">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-brand/10 text-brand-purple">
            <Icon name="user" size={34} />
          </div>
          <div>
            <p className="text-base font-semibold text-text">Your shop, in one place</p>
            <p className="mt-1 text-sm text-text-muted">
              Sign in to track your shop, group buys and conversations.
            </p>
          </div>
          <div className="flex flex-col gap-2.5">
            <Link
              href="/signup"
              className="inline-flex h-12 w-full items-center justify-center rounded-full bg-gradient-brand px-6 text-sm font-bold text-white shadow-card transition-all hover:brightness-110"
            >
              Create an account
            </Link>
            <Link
              href="/login"
              className="inline-flex h-12 w-full items-center justify-center rounded-full border border-brand-purple px-6 text-sm font-bold text-brand-purple transition-colors hover:bg-brand-purple/10"
            >
              Sign in
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

function Section({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <section className="overflow-hidden rounded-xl border border-border bg-white shadow-card">
      {title && (
        <p className="border-b border-border px-5 pb-2 pt-4 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
          {title}
        </p>
      )}
      <ul className={title ? "" : "pt-1 pb-1"}>{children}</ul>
    </section>
  );
}

function Row({
  icon,
  label,
  href,
  soon,
}: {
  icon: IconName;
  label: string;
  href?: string;
  soon?: boolean;
}) {
  const inner = (
    <>
      <Icon name={icon} size={19} className="shrink-0 text-brand-purple" />
      <span className="min-w-0 flex-1 truncate text-sm font-medium text-text">{label}</span>
      {soon ? (
        <Badge variant="neutral">Soon</Badge>
      ) : (
        <Icon name="chevronRight" size={17} className="shrink-0 text-text-muted" />
      )}
    </>
  );

  if (soon) {
    return (
      <li className="border-b border-border last:border-b-0">
        <span className="flex min-h-[52px] w-full items-center gap-3 px-5 py-3 opacity-60">
          {inner}
        </span>
      </li>
    );
  }

  return (
    <li className="border-b border-border last:border-b-0">
      <Link
        href={href!}
        className="flex min-h-[52px] w-full items-center gap-3 px-5 py-3 transition-colors hover:bg-bg-subtle"
      >
        {inner}
      </Link>
    </li>
  );
}
