import * as React from "react";
import { Icon } from "./icon";
import { cn } from "@/lib/utils";
import { formatTZS, formatTZSCompact } from "@/lib/utils";

export interface FlashDealData {
  id: string;
  title: string;
  price_tzs: number;       // actual price
  oldPrice_tzs: number;    // pre-discount price
  discountPct: number;     // 0-100
  imageUrl?: string | null;
  storeName?: string;
}

/**
 * Flash deal product card — pink discount badge, product tile, price +
 * strikethrough old price. Renders only real deal data.
 */
export function FlashDealCard({ deal, className }: { deal: FlashDealData; className?: string }) {
  return (
    <article
      className={cn(
        "relative overflow-hidden rounded-xl border border-border bg-white p-3 shadow-card",
        className,
      )}
    >
      <span className="absolute left-2.5 top-2.5 z-10 inline-flex items-center rounded-full bg-brand-pink px-2.5 py-1 text-xs font-bold text-white">
        -{deal.discountPct}%
      </span>

      <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-bg-subtle">
        {deal.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={deal.imageUrl} alt={deal.title} className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-text-muted">
            <Icon name="package" size={32} />
          </span>
        )}
      </div>

      <div className="mt-3">
        <h3 className="truncate text-sm font-semibold text-text">{deal.title}</h3>
        {deal.storeName && (
          <p className="truncate text-[11px] text-text-muted">{deal.storeName}</p>
        )}
        <p className="mt-1 text-base font-bold text-text">{formatTZS(deal.price_tzs)}</p>
        <p className="text-xs text-text-muted line-through">
          {formatTZSCompact(deal.oldPrice_tzs)}
        </p>
      </div>
    </article>
  );
}
