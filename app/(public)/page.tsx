import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Icon } from "@/components/ui/icon";
import { BrandCarousel } from "@/components/ui/brand-carousel";
import { JsonLd } from "@/components/seo/json-ld";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo";
import { MARKETS, SITE_NAME } from "@/lib/constants";
import { listActiveBrands } from "@/lib/repositories";

export const metadata: Metadata = {
  title: `${SITE_NAME} — Social Commerce & Business Marketplace`,
  description:
    "ShopNekt connects buyers, sellers, and service providers — commerce, social, and business discovery in East Africa.",
};

export const dynamic = "force-dynamic";

/**
 * Homepage (PRD §6 A) — above-the-fold content rendered server-side.
 * Static shell + live Brand Showcase carousel. Never fabricates content.
 */
export default async function HomePage() {
  const brandsResult = await listActiveBrands();
  const brands = brandsResult.status === "ok" ? brandsResult.data : [];

  return (
    <AppShell>
      <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />
      <div className="mx-auto flex w-full max-w-content flex-col gap-4 px-4 py-5">
        {/* 1 — Brand Showcase carousel */}
        <BrandCarousel brands={brands} />

        {/* 2 — Start Selling */}
        <section aria-labelledby="start-selling-heading">
          <div className="rounded-xl border border-border bg-white p-5 shadow-card md:p-6">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-brand text-white">
                <Icon name="shop" size={22} />
              </div>
              <div className="min-w-0">
                <h2 id="start-selling-heading" className="text-[17px] font-bold text-text">
                  Start Selling on ShopNekt
                </h2>
                <p className="mt-1 text-sm text-text-muted">
                  ShopNekt — The Global Marketplace
                </p>
              </div>
            </div>
            <Link
              href="/start-selling"
              className="mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-gradient-brand text-base font-bold text-white shadow-card transition-all hover:brightness-110"
            >
              Start Selling
              <Icon name="forward" size={18} />
            </Link>
          </div>
        </section>

        {/* 3 — Chat with 360 AI */}
        <Link
          href="/ai"
          aria-label="Chat with 360 AI"
          className="flex items-start gap-4 rounded-xl border border-border bg-white p-5 shadow-card transition-shadow hover:shadow-elevated"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-brand text-white">
            <Icon name="ai" size={22} />
          </div>
          <div className="min-w-0">
            <h2 className="text-[17px] font-bold text-text">Chat with 360 AI</h2>
            <p className="mt-1 text-sm text-text-muted">
              Tell me what you want — AI will find you the right store
            </p>
          </div>
        </Link>

        {/* 4 — Find Services Near You */}
        <Link
          href="/services"
          aria-label="Find Services Near You"
          className="flex items-start gap-4 rounded-xl border border-border bg-white p-5 shadow-card transition-shadow hover:shadow-elevated"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-brand text-white">
            <Icon name="location" size={22} />
          </div>
          <div className="min-w-0">
            <h2 className="text-[17px] font-bold text-text">Find Services Near You</h2>
            <p className="mt-1 text-sm text-text-muted">
              Discover services and professionals around you
            </p>
          </div>
        </Link>

        {/* 5 — Four product markets */}
        <section aria-labelledby="markets-heading">
          <h2 id="markets-heading" className="mb-1.5 mt-2 text-base font-semibold text-text">
            Explore the Markets
          </h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {MARKETS.map((market) => (
              <Link
                key={market.slug}
                href={`/market/${market.slug}`}
                className="group flex items-center gap-3 rounded-xl border border-border bg-white p-3 shadow-card transition-shadow hover:shadow-elevated"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-purple/10 text-brand-purple transition-colors group-hover:bg-brand-purple/15">
                  <Icon name={market.icon} size={20} />
                </div>
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold text-text">{market.label}</h3>
                  <p className="text-[11px] text-text-muted">Explore</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
