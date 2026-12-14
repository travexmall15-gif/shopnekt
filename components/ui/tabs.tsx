"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface TabItem {
  id: string;
  label: string;
}

/**
 * Pill tabs — horizontal pill row, active = brand gradient fill + white text.
 * Fully client-side state; no navigation (route segments handle the views).
 */
export function Tabs({
  items,
  active,
  onChange,
  className,
  ariaLabel,
}: {
  items: TabItem[];
  active: string;
  onChange: (id: string) => void;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn("flex gap-2 overflow-x-auto no-scrollbar", className)}
    >
      {items.map((item) => {
        const isActive = item.id === active;
        return (
          <button
            key={item.id}
            role="tab"
            aria-selected={isActive}
            type="button"
            onClick={() => onChange(item.id)}
            className={cn(
              "inline-flex h-9 shrink-0 items-center rounded-full px-4 text-sm font-semibold transition-colors focus-visible:outline-none",
              isActive
                ? "bg-gradient-brand text-white shadow-sm"
                : "bg-bg-subtle text-text-muted hover:bg-border",
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
