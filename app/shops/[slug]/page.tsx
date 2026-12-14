import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { PendingBackend } from "@/components/layout/pending-backend";
import { getPublicShopBySlug } from "@/lib/repositories";

export const metadata: Metadata = {
  title: "Shop",
};

export const dynamic = "force-dynamic";

/**
 * Public store page (PRD §6 G). SSR-ready, restricted public view only.
 * Unapproved/unprovisioned stores render an honest pending state — not 404-by-default.
 */
export default async function ShopPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const result = await getPublicShopBySlug(slug);

  if (result.status === "unconfigured") {
    return (
      <AppShell>
        <div className="mx-auto w-full max-w-content px-4 py-10">
          <PendingBackend
            title="Shops are not available yet"
            description="Public stores render once the backend is connected and a shop is approved and active."
            icon="store"
            ctaLabel="Browse markets"
            ctaHref="/market"
          />
        </div>
      </AppShell>
    );
  }

  if (result.status === "error" || !result.data) {
    notFound();
  }

  const shop = result.data;
  return (
    <AppShell>
      <div className="mx-auto w-full max-w-content flex-col gap-4 px-4 py-6">
        <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-card">
          {shop.cover_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={shop.cover_url} alt="" className="h-40 w-full object-cover" />
          ) : (
            <div className="h-40 w-full bg-gradient-brand" />
          )}
          <div className="p-6">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-purple">Shop</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-text">{shop.name}</h1>
            {shop.address_city && <p className="mt-1 text-sm text-text-muted">{shop.address_city}</p>}
            {shop.description && <p className="mt-3 text-sm leading-relaxed text-text">{shop.description}</p>}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
