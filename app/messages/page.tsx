"use client";

import * as React from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Icon } from "@/components/ui/icon";

interface Conversation {
  id: string;
  title: string;
  lastMessage: string;
  timeAgo: string;
  unread: number;
}

/**
 * Messages — search conversations + honest empty state.
 * V1: no backend yet — an empty-state is rendered; search filters the (empty) list.
 */
export default function MessagesPage() {
  const [query, setQuery] = React.useState("");
  const conversations: Conversation[] = [];

  const filtered = conversations.filter((c) =>
    c.title.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-content flex-col gap-4 px-4 py-5">
        <h1 className="text-2xl font-bold tracking-tight text-text">Messages</h1>

        <label className="flex h-12 w-full items-center gap-2.5 rounded-xl border border-border bg-bg-subtle px-4">
          <Icon name="search" size={18} className="shrink-0 text-text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search conversations…"
            aria-label="Search conversations"
            className="w-full bg-transparent text-base placeholder:text-text-muted focus-visible:outline-none"
          />
        </label>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-5 py-10">
            <div className="flex h-32 w-32 items-center justify-center rounded-full bg-gradient-brand/10 text-brand-purple">
              <Icon name="chat" size={48} />
            </div>
            {query ? (
              <>
                <h2 className="text-lg font-semibold text-text">No matching conversations</h2>
                <p className="max-w-xs text-center text-sm text-text-muted">
                  Nothing found for “{query}”. Try a different name or seller.
                </p>
              </>
            ) : (
              <>
                <h2 className="text-lg font-semibold text-text">No messages yet</h2>
                <p className="max-w-xs text-center text-sm text-text-muted">
                  Your conversations with sellers will appear here.
                </p>
                <Link
                  href="/market"
                  className="inline-flex h-12 w-full max-w-xs items-center justify-center gap-2 rounded-full bg-gradient-brand text-base font-bold text-white shadow-card transition-all hover:brightness-110"
                >
                  Start Shopping
                </Link>
              </>
            )}
          </div>
        ) : (
          <ul className="flex flex-col gap-2" aria-label="Conversations">
            {filtered.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/messages/${c.id}`}
                  className="flex items-center gap-3 rounded-xl border border-border bg-white p-4 shadow-card"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-brand text-sm font-bold text-white">
                    {c.title.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-text">{c.title}</p>
                    <p className="truncate text-xs text-text-muted">{c.lastMessage}</p>
                  </div>
                  <span className="shrink-0 text-[11px] text-text-muted">{c.timeAgo}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </AppShell>
  );
}
