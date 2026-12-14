import * as React from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Icon, type IconName } from "@/components/ui/icon";
import { EmptyState } from "@/components/ui/empty-state";
import type { MarketSlug } from "@/types/database";
import { MARKETS } from "@/lib/constants";

export interface MarketMeta {
  slug: MarketSlug;
  label: string;
  description: string;
  icon: IconName;
  categories: string[];
  href: string;
}

export const MARKET_META: MarketMeta[] = [
  {
    slug: "fashion",
    label: "Fashion Market",
    description: "Clothing, shoes, accessories, beauty and more — from real, approved shops.",
    icon: "shirt",
    categories: ["Clothing", "Shoes", "Accessories", "Beauty"],
    href: "/market/fashion",
  },
  {
    slug: "electronics",
    label: "Electronics Market",
    description: "Appliances, gadgets and devices from verified shops.",
    icon: "cpu",
    categories: ["Phones", "Appliances", "Gadgets", "Audio"],
    href: "/market/electronics",
  },
  {
    slug: "vehicle",
    label: "Vehicle Market",
    description: "Cars, motorcycles, spare parts and accessories.",
    icon: "car",
    categories: ["Cars", "Motorcycles", "Spares", "Accessories"],
    href: "/market/vehicle",
  },
  {
    slug: "home-living",
    label: "Home Living Market",
    description: "Furniture, decor and home essentials.",
    icon: "sofa",
    categories: ["Furniture", "Decor", "Kitchen", "Lighting"],
    href: "/market/home-living",
  },
];

/** Market hub — honest empty state, category chips, and market linkage. */
export function MarketHub({ meta }: { meta: MarketMeta }) {
  return (
    <AppShell>
      <div className="mx-auto w-full max-w-content flex-col gap-5 px-4 py-6">
        <div className="flex items-start gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-brand text-white">
            <Icon name={meta.icon} size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-text md:text-3xl">{meta.label}</h1>
            <p className="mt-1 text-sm text-text-muted">{meta.description}</p>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar" role="list" aria-label="Categories">
          {meta.categories.map((cat) => (
            <span
              key={cat}
              role="listitem"
              className="inline-flex h-9 shrink-0 items-center rounded-full border border-border bg-white px-4 text-xs font-semibold text-text transition-colors hover:border-brand-purple hover:text-brand-purple"
            >
              {cat}
            </span>
          ))}
        </div>

        <EmptyState
          icon={<Icon name={meta.icon} size={32} />}
          title={`No ${(meta.label.split(" ")[0] ?? "market").toLowerCase()} products yet`}
          description="Products appear here once real, approved shops go live. ShopNekt never fabricates listings."
          actionLabel="Browse all markets"
          href="/market"
        />

        <div className="flex flex-wrap gap-3">
          {MARKETS.filter((m) => m.slug !== meta.slug).map((m) => (
            <Link
              key={m.slug}
              href={`/market/${m.slug}`}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-text transition-colors hover:border-brand-purple hover:text-brand-purple"
            >
              <Icon name={m.icon} size={15} />
              {m.label}
            </Link>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

