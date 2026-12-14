import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Icon } from "@/components/ui/icon";

export const metadata: Metadata = {
  title: "Chat with 360 AI",
  description: "Ask 360 AI — AI finds the right store for what you want.",
};

/**
 * 360 AI foundation (PRD §6 J).
 * Honest: the assistant is not connected yet — this page shows suggestions that
 * link to REAL destinations and never fakes an AI response. AI drafts only;
 * publishing content always requires human confirmation.
 */
export default function AiPage() {
  const suggestions = [
    { label: "Find me a shop", hint: "Browse the market", href: "/market" },
    { label: "Find services nearby", hint: "Discover providers", href: "/services" },
    { label: "See active flash deals", hint: "Time-boxed offers", href: "/flash-deals" },
    { label: "Join a group buy", hint: "Collective savings", href: "/group-buy" },
  ];

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-content flex-col gap-4 px-4 py-6">
        <div className="flex items-center gap-2">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-brand text-white">
            <Icon name="ai" size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-text">Chat with 360 AI</h1>
            <p className="text-sm text-text-muted">AI helps find the right store, product and deal — it never publishes on your behalf.</p>
          </div>
        </div>

        {/* Honest "not connected" state — never a simulated answer */}
        <div className="rounded-2xl border border-border bg-white p-5 shadow-card">
          <p className="text-sm text-text-muted">
            360 AI is not yet connected to a live model. Suggestions below are real destinations —
            get the answer you need by browsing. When connected, AI drafts only; you confirm anything published.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {suggestions.map((s) => (
            <Link
              key={s.href + s.label}
              href={s.href}
              className="group flex items-center gap-3 rounded-xl border border-border bg-white p-4 shadow-card transition-all hover:shadow-elevated"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-brand/10 text-brand-purple">
                <Icon name="ai" size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-text">{s.label}</p>
                <p className="text-xs text-text-muted">{s.hint}</p>
              </div>
              <Icon name="chevronRight" size={16} className="ml-auto shrink-0 text-text-muted transition-transform group-hover:translate-x-0.5" />
            </Link>
          ))}
        </div>

        <div className="rounded-xl border border-dashed border-border bg-bg-subtle p-4 text-center text-sm text-text-muted">
          AI drafts only — published content always requires your human confirmation.
        </div>
      </div>
    </AppShell>
  );
}
