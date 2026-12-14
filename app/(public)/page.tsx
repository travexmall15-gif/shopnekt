import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Icon } from "@/components/ui/icon";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { MARKETS, SITE_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: `${SITE_NAME} — Social Commerce & Business Marketplace`,
  description:
    "ShopNekt connects buyers, sellers, and service providers — commerce, social, and business discovery in East Africa.",
};

export default function HomePage() {
  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-content flex-col gap-6 px-4 py-6">
        {/* Hero / promotional strip */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-brand p-6 text-white md:p-10">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wider opacity-90">
              Social commerce for East Africa
            </p>
            <h1 className="mt-3 text-3xl font-bold leading-tight md:text-[2.5rem]">
              Buy, sell and discover — in one marketplace
            </h1>
            <p className="mt-3 text-base text-white/90 md:text-lg">
              ShopNekt brings product sellers, service providers and buyers together —
              fast, simple and mobile-first.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/login"
                className="inline-flex h-12 items-center rounded-lg bg-white px-6 text-base font-semibold text-brand-purple transition-all hover:brightness-95"
              >
                Start Selling
              </Link>
              <Link
                href="/group-buy"
                className="inline-flex h-12 items-center rounded-lg border border-white/60 px-6 text-base font-semibold text-white transition-all hover:bg-white/10"
              >
                Find Group Buys
              </Link>
            </div>
          </div>
        </section>

        {/* Brand Showcase — empty state (no brands yet — honest) */}
        <section aria-labelledby="brand-showcase-heading">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="brand-showcase-heading" className="text-lg font-semibold text-text">
              Featured Brands
            </h2>
            <Badge variant="neutral">Coming soon</Badge>
          </div>
          <EmptyState
            icon={<Icon name="store" size={32} />}
            title="No featured brands yet"
            description="Brand Showcase activates once brands are registered and payment is verified."
          />
        </section>

        {/* Four markets */}
        <section aria-labelledby="markets-heading">
          <h2 id="markets-heading" className="mb-3 text-lg font-semibold text-text">
            Explore the Markets
          </h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {MARKETS.map((market) => (
              <Link key={market.slug} href={`/market/${market.slug}`} className="block h-full">
                <Card interactive className="flex h-full flex-col items-start justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-bg-subtle text-brand-purple">
                    <Icon name={market.icon} size={22} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-text">{market.label}</h3>
                    <p className="mt-1 text-xs text-text-muted">Explore products</p>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        {/* Find Services + 360 AI — real entries, clearly scoped */}
        <section aria-labelledby="discover-heading">
          <h2 id="discover-heading" className="mb-3 text-lg font-semibold text-text">
            Discover &amp; Ask
          </h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <Link href="/services" className="block h-full">
              <Card interactive className="flex h-full flex-col justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-bg-subtle text-brand-purple">
                    <Icon name="location" size={22} />
                  </div>
                  <span className="font-semibold text-text">Find Services Near You</span>
                </div>
                <span className="flex items-center gap-1 text-sm font-semibold text-brand-purple">
                  Browse approved providers
                  <Icon name="chevronRight" size={16} />
                </span>
              </Card>
            </Link>
            <Link href="/ai" className="block h-full">
              <Card interactive className="flex h-full flex-col justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-bg-subtle text-brand-purple">
                    <Icon name="ai" size={22} />
                  </div>
                  <span className="font-semibold text-text">Chat with 360 AI</span>
                </div>
                <span className="flex items-center gap-1 text-sm font-semibold text-brand-purple">
                  Marketplace help, on demand
                  <Icon name="chevronRight" size={16} />
                </span>
              </Card>
            </Link>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
