import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Icon } from "@/components/ui/icon";
import { EmptyState } from "@/components/ui/empty-state";
import { JsonLd } from "@/components/seo/json-ld";
import { getConfiguredSiteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Find Services Near You",
  description: "Discover vetted service providers near you — cleaning, repair, delivery and more.",
};

/**
 * Find Services Near You (PRD §6 I).
 * Honest: only approved + provisioned providers are discoverable. Coarse location
 * (city/country) only — never exact address/geo. No fabricated providers.
 */
export default async function ServicesPage() {
  const siteUrl = getConfiguredSiteUrl();
  return (
    <AppShell>
      {siteUrl ? <JsonLd data={{ "@context": "https://schema.org", "@type": "Service", name: "ShopNekt Services", description: "Vetted service providers near you", url: siteUrl }} /> : null}
      <div className="mx-auto w-full max-w-content flex-col gap-4 px-4 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-brand text-white">
            <Icon name="location" size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-text">Find Services Near You</h1>
            <p className="mt-0.5 text-sm text-text-muted">Vetted, reviewed professionals around you.</p>
          </div>
        </div>

        <p className="rounded-lg border border-border bg-bg-subtle p-3 text-xs text-text-muted">
          Location is used only for discovery. Discovery shows coarse location (city/country) — never exact addresses or coordinates. Full provider listing activates when the Supabase backend is connected.
        </p>

        <EmptyState
          icon={<Icon name="location" size={32} />}
          title="No services found yet"
          description="Approved service providers appear here once the first shops go live. ShopNekt never fabricates providers."
          actionLabel="How it works"
          href="/start-selling"
        />

        <div className="flex gap-3 flex-wrap">
          <Link href="/start-selling" className="inline-flex h-11 items-center gap-2 rounded-full bg-gradient-brand px-5 text-sm font-bold text-white shadow-card transition-all hover:brightness-110">
            Offer your services <Icon name="forward" size={16} />
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
