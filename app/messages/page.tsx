import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Icon } from "@/components/ui/icon";
import { EmptyState } from "@/components/ui/empty-state";
import { listConversationsForUser } from "@/lib/repositories";
import { getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Messages",
  description: "Conversations with sellers — buyer and seller messaging.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * Messages inbox (PRD §6 O) — honest, session-aware.
 * Participants-scoped; never fabricates conversations.
 */
export default async function MessagesPage() {
  const user = await getCurrentUser();
  const result = await listConversationsForUser();
  const conversations = result.status === "ok" ? result.data : [];

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-content flex-col gap-4 px-4 py-5">
        <h1 className="text-2xl font-bold tracking-tight text-text">Messages</h1>

        {!user ? (
          <EmptyState
            icon={<Icon name="chat" size={32} />}
            title="Sign in to view messages"
            description="Your conversations with sellers appear here once you sign in."
            actionLabel="Sign in"
            href="/login"
          />
        ) : conversations.length === 0 ? (
          <EmptyState
            icon={<Icon name="chat" size={32} />}
            title={result.status === "unconfigured" ? "Messages not available yet" : "No conversations yet"}
            description={
              result.status === "unconfigured"
                ? "Conversations appear once the Supabase backend is connected."
                : "Your conversations with sellers appear here."
            }
            actionLabel="Start shopping"
            href="/market"
          />
        ) : (
          <ul className="flex flex-col gap-2" aria-label="Conversations">
            {conversations.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/messages/${c.id}`}
                  className="flex items-center gap-3 rounded-xl border border-border bg-white p-4 shadow-card transition-colors hover:bg-bg-subtle"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-brand text-sm font-bold text-white">
                    {(c.participant_a === user.id ? c.participant_b : c.participant_a).slice(0, 2).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-text">
                      {c.participant_a === user.id ? "Seller" : "Buyer"} · {c.id.slice(0, 8)}
                    </p>
                    <p className="truncate text-xs text-text-muted">{new Date(c.created_at).toLocaleDateString("en-TZ")}</p>
                  </div>
                  <Icon name="chevronRight" size={16} className="shrink-0 text-text-muted" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </AppShell>
  );
}
