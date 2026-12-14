"use client";

import * as React from "react";
import { Icon } from "./icon";
import { cn } from "@/lib/utils";
import { formatTZS } from "@/lib/utils";

export interface GroupBuyData {
  id: string;
  title: string;
  price_tzs: number;        // normal price
  groupPrice_tzs: number;   // group price
  joined: number;
  target: number;           // target total members
  status: "filling" | "ready" | "expired";
  imageUrl?: string | null;
}

/**
 * Group-buy offer card — product tile, prices, progress bar, Join button.
 * Shows real data only. Join-state is controlled; the page wires the real action.
 */
export function GroupBuyCard({
  group,
  joined = false,
  onJoin,
  className,
}: {
  group: GroupBuyData;
  joined?: boolean;
  onJoin?: (id: string) => void;
  className?: string;
}) {
  const remaining = Math.max(0, group.target - group.joined);
  const pct = Math.min(100, Math.round((group.joined / group.target) * 100));

  return (
    <article className={cn("rounded-xl border border-border bg-white p-4 shadow-card", className)}>
      <div className="flex items-center gap-3">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-bg-subtle">
          {group.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={group.imageUrl} alt={group.title} className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-text-muted">
              <Icon name="package" size={28} />
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-bold text-text">{group.title}</h3>
          <p className="mt-0.5 text-xs text-text-muted">{formatTZS(group.price_tzs)}</p>
          <p className="mt-1 text-sm font-bold text-brand-pink">
            Group Price <span className="text-text">{formatTZS(group.groupPrice_tzs)}</span>
          </p>
        </div>
      </div>

      <div className="mt-4">
        <div className="flex items-baseline justify-between text-xs font-medium text-text-muted">
          <span>
            <span className="font-bold text-text">{group.joined}</span> joined
          </span>
          <span>of {group.target}</span>
        </div>
        <div
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-bg-subtle"
        >
          <div
            className="h-full rounded-full bg-gradient-brand transition-[width]"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="mt-1.5 text-xs text-text-muted">{remaining} left</p>
      </div>

      <button
        type="button"
        disabled={joined || group.joined >= group.target}
        onClick={() => onJoin?.(group.id)}
        className="mt-3 flex h-12 w-full items-center justify-center rounded-full bg-gradient-brand text-sm font-bold text-white shadow-card transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:bg-bg-subtle disabled:text-text-muted disabled:shadow-none"
      >
        {joined ? "Joined" : "Join Group"}
      </button>
    </article>
  );
}
