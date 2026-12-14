import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Icon, type IconName } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { getCurrentUser } from "@/lib/supabase/server";
import { signOut } from "@/lib/auth/actions";

export const metadata: Metadata = {
  title: "Profile",
  description: "Your ShopNekt profile — shop, communications and account.",
};

export default async function ProfilePage() {
  const user = await getCurrentUser();
  const name = (user?.user_metadata?.full_name as string | undefined) ?? user?.email?.split("@")[0] ?? null;
  const email = user?.email ?? null;
  const initials = name
    ? name.split(/\s+/).map((p) => p[0]).join("").slice(0, 2).toUpperCase()
    : null;

  return (
    <AppShell>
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

            {/* ACCOUNT & APP */}
            <Section title="Account & app">
              <Row icon="edit" label="Edit Profile" soon />
              <Row icon="settings" label="Settings" soon />
              <li className="border-t border-border last:border-b-0">
                <form action={signOut}>
                  <button
                    type="submit"
                    className="flex min-h-[52px] w-full items-center gap-3 px-5 py-3 text-left text-sm font-medium text-danger transition-colors hover:bg-bg-subtle"
                  >
                    <Icon name="close" size={19} className="shrink-0" />
                    Sign out
                  </button>
                </form>
              </li>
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
    </AppShell>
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
