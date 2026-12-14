"use client";

import * as React from "react";
import { Icon } from "./icon";
import { cn } from "@/lib/utils";

/**
 * Lightweight horizontal carousel — native scroll-snap + buttons.
 * Used for brand showcase / product rails (empty state when no items).
 */
export function Carousel({
  children,
  className,
  label = "Carousel",
}: {
  children: React.ReactNode;
  className?: string;
  label?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <div className={cn("relative", className)}>
      <div
        ref={ref}
        role="region"
        aria-label={label}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
      <div className="mt-2 flex gap-2">
        <button
          type="button"
          aria-label="Scroll left"
          onClick={() => scroll(-1)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-text transition-colors hover:bg-bg-subtle"
        >
          <Icon name="back" size={18} />
        </button>
        <button
          type="button"
          aria-label="Scroll right"
          onClick={() => scroll(1)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-text transition-colors hover:bg-bg-subtle"
        >
          <Icon name="forward" size={18} />
        </button>
      </div>
    </div>
  );
}
