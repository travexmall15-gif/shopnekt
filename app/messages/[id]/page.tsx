import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { Icon } from "@/components/ui/icon";
import { PendingBackend } from "@/components/layout/pending-backend";
import { listMessagesForConversation } from "@/lib/repositories";

export const metadata: Metadata = {
  title: "Conversation",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * Conversation detail (PRD §6 O) — participant-scoped messages.
 */
export default async function ConversationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await listMessagesForConversation(id);

  if (result.status === "unconfigured") {
    return (
      <AppShell>
        <div className="mx-auto w-full max-w-content px-4 py-10">
          <PendingBackend
            title="Messages not available yet"
            description="Message history renders once the Supabase backend is connected."
            icon="chat"
            ctaLabel="Back to inbox"
            ctaHref="/messages"
          />
        </div>
      </AppShell>
    );
  }

  if (result.status === "error") {
    notFound();
  }

  const messages = result.data;

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-content flex-col gap-4 px-4 py-5">
        <Link href="/messages" className="inline-flex items-center gap-2 text-sm font-semibold text-text-muted hover:text-brand-purple">
          <Icon name="back" size={18} /> Inbox
        </Link>
        <div className="flex flex-col gap-3">
          {messages.length === 0 ? (
            <p className="rounded-xl border border-border bg-white p-8 text-center text-sm text-text-muted">
              No messages in this conversation yet.
            </p>
          ) : (
            messages.map((m) => (
              <article key={m.id} className="rounded-2xl border border-border bg-white p-4 shadow-card">
                <p className="text-xs text-text-muted">{new Date(m.created_at).toLocaleString("en-TZ")}</p>
                <p className="mt-1 text-sm text-text">{m.body}</p>
              </article>
            ))
          )}
        </div>
      </div>
    </AppShell>
  );
}
