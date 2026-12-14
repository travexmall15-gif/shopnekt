import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { PendingBackend } from "@/components/layout/pending-backend";
import { serviceJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
import { getServiceProviderBySlug } from "@/lib/repositories";

export const metadata: Metadata = {
  title: "Service Provider",
};

export const dynamic = "force-dynamic";

/**
 * Public service provider profile (PRD §6 E/G).
 * Renders only the restricted, allow-listed public view — never private data.
 * Unapproved/unprovisioned profiles → 404 / honest pending state.
 */
export default async function ServiceProviderPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const result = await getServiceProviderBySlug(slug);

  if (result.status === "unconfigured") {
    return (
      <AppShell>
        <div className="mx-auto w-full max-w-content px-4 py-10">
          <PendingBackend
            title="Profiles not available yet"
            description="Service provider profiles render once the backend is connected. Until then this page shows no placeholder data."
            icon="location"
            ctaLabel="Browse services"
            ctaHref="/services"
          />
        </div>
      </AppShell>
    );
  }

  if (result.status === "error" || !result.data) {
    notFound();
  }

  const provider = result.data;
  const jsonLd = serviceJsonLd({
    name: provider.business_name,
    description: provider.description ?? "Vetted service provider on ShopNekt",
    slug: provider.slug,
  });

  return (
    <AppShell>
      <JsonLd data={jsonLd} />
      <div className="mx-auto w-full max-w-content flex-col gap-4 px-4 py-6">
        <div className="rounded-2xl border border-border bg-white p-6 shadow-card">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-purple">Service Provider</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-text md:text-3xl">{provider.business_name}</h1>
          {provider.address_city && (
            <p className="mt-1 text-sm text-text-muted">{provider.address_city}</p>
          )}
          {provider.description && (
            <p className="mt-3 text-sm leading-relaxed text-text">{provider.description}</p>
          )}
        </div>
      </div>
    </AppShell>
  );
}
