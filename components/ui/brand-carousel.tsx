import * as React from "react";
import Image from "next/image";
import { Icon } from "./icon";
import { EmptyState } from "./empty-state";
import { cn } from "@/lib/utils";

export interface BrandTile {
  id: string;
  name: string;
  /** Optional logo URL — renders a placeholder when absent, never a fake logo.
   * Remote URLs must match the `next/image` remote patterns in next.config.ts
   * (Supabase Storage hosts); a non-matching host will fail to render. */
  logoUrl?: string | null;
}

/**
 * Brand Showcase carousel — horizontal scroll of active paid brands.
 * Renders an honest empty state when no brands exist (V1: none yet).
 * Chevron is rendered only when brands exist.
 */
export function BrandCarousel({
  brands = [],
  className,
}: {
  brands?: BrandTile[];
  className?: string;
}) {
  return (
    <section aria-labelledby="brand-showcase-heading" className={cn("w-full", className)}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 id="brand-showcase-heading" className="text-base font-semibold text-text">
          Featured Brands
        </h2>
        {brands.length > 0 && (
          <Icon name="chevronRight" size={20} className="text-text-muted" />
        )}
      </div>

      {brands.length === 0 ? (
        <div className="flex min-h-[84px] items-center rounded-xl border border-dashed border-border bg-bg-subtle px-4">
          <EmptyState
            icon={<Icon name="store" size={28} />}
            title="No brands yet"
            description="Brand Showcase activates once brands are registered and payment verified."
            className="bg-transparent py-6"
          />
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-1 pt-1">
          {brands.map((brand) => (
            <div
              key={brand.id}
              className="flex w-24 shrink-0 flex-col items-center gap-2"
            >
              <span className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-border bg-white">
                {brand.logoUrl ? (
                  <Image
                    src={brand.logoUrl}
                    // Decorative — the brand name is always visible next to it.
                    alt=""
                    width={64}
                    height={64}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-brand text-2xl font-bold text-white">
                    {brand.name.charAt(0).toUpperCase()}
                  </span>
                )}
              </span>
              <span className="max-w-full truncate text-xs font-medium text-text">
                {brand.name}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
