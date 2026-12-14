import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { BrandCarousel } from "@/components/ui/brand-carousel";
import { listActiveBrands } from "@/lib/repositories";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";

export const metadata: Metadata = {
  title: "Brand Showcase",
  description: "Featured brands on ShopNekt — active paid placements only.",
};

export const dynamic = "force-dynamic";

export default async function BrandsPage() {
  const result = await listActiveBrands();
  const brands = result.status === "ok" ? result.data : [];

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-content flex-col gap-5 px-4 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-text">Brand Showcase</h1>
            <p className="mt-0.5 text-sm text-text-muted">Only verified, payment-verified brands appear here.</p>
          </div>
        </div>

        <BrandCarousel brands={brands} />

        {brands.length === 0 && (
          <EmptyState
            icon={<Icon name="store" size={32} />}
            title="No brands yet"
            description="Brand Showcase activates once brands register, complete payment verification and go live."
            actionLabel="Back to home"
            href="/"
          />
        )}

        <div className="rounded-xl border border-dashed border-border bg-bg-subtle p-4 text-center">
          <p className="text-sm text-text-muted">
            Interested in advertising?{" "}
            <Link href="/terms" className="font-semibold text-brand-purple hover:underline">See the terms</Link>.
          </p>
        </div>
      </div>
    </AppShell>
  );
}
