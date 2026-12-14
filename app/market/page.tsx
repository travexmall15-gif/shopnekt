import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Icon, type IconName } from "@/components/ui/icon";

export const metadata: Metadata = {
  title: "Discover Marketplaces",
  description: "Browse ShopNekt product markets — Fashion, Vehicle, Electronics and Home Living.",
};

interface MarketCardData {
  slug: string;
  title: string;
  description: string;
  icon: IconName;
}

const FEATURED: MarketCardData[] = [
  {
    slug: "fashion",
    title: "Fashion Market",
    description: "Clothing, shoes, accessories, beauty & more",
    icon: "shirt",
  },
  {
    slug: "vehicle",
    title: "Vehicle Market",
    description: "Cars, motorcycles, spare parts & accessories",
    icon: "car",
  },
];

const MORE: MarketCardData[] = [
  {
    slug: "electronics",
    title: "Electronics",
    description: "Appliances, gadgets & devices",
    icon: "cpu",
  },
  {
    slug: "home-living",
    title: "Home Living",
    description: "Furniture, decor & home essentials",
    icon: "sofa",
  },
];

export default function MarketsPage() {
  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-content flex-col gap-5 px-4 py-6">
        <h1 className="text-2xl font-bold tracking-tight text-text">
          Discover Marketplaces
        </h1>

        {FEATURED.map((market) => (
          <div
            key={market.slug}
            className="rounded-xl border border-border bg-white p-5 shadow-card md:p-6"
          >
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-purple/10 text-brand-purple">
                <Icon name={market.icon} size={24} />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-bold text-text">{market.title}</h2>
                <p className="mt-1 text-sm text-text-muted">{market.description}</p>
                <Link
                  href={`/market/${market.slug}`}
                  className="mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-gradient-brand px-5 text-sm font-bold text-white transition-all hover:brightness-110"
                >
                  Explore
                  <Icon name="forward" size={16} />
                </Link>
              </div>
            </div>
          </div>
        ))}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {MORE.map((market) => (
            <Link
              key={market.slug}
              href={`/market/${market.slug}`}
              className="flex items-center gap-3 rounded-xl border border-border bg-white p-4 shadow-card transition-shadow hover:shadow-elevated"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-bg-subtle text-brand-purple">
                <Icon name={market.icon} size={22} />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-text">{market.title}</h3>
                <p className="text-xs text-text-muted">{market.description}</p>
              </div>
              <Icon name="chevronRight" size={18} className="shrink-0 text-text-muted" />
            </Link>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
