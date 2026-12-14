"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Pull-to-refresh wrapper — touch-based. Non-functional outside real data feeds;
 * use only where a real refresh source exists.
 */
export function PullToRefresh({
  onRefresh,
  children,
  className,
}: {
  onRefresh: () => Promise<void> | void;
  children: React.ReactNode;
  className?: string;
}) {
  const [pulling, setPulling] = React.useState(false);
  const [refreshing, setRefreshing] = React.useState(false);
  const startY = React.useRef<number | null>(null);

  const handleStart = (e: React.TouchEvent) => {
    startY.current = e.touches[0]?.clientY ?? null;
  };
  const handleMove = (e: React.TouchEvent) => {
    if (startY.current === null) return;
    const y = e.touches[0]?.clientY ?? startY.current;
    const delta = y - startY.current;
    setPulling(delta > 70);
  };
  const handleEnd = async () => {
    if (pulling && !refreshing) {
      setRefreshing(true);
      try {
        await onRefresh();
      } finally {
        setRefreshing(false);
        setPulling(false);
        startY.current = null;
      }
    } else {
      setPulling(false);
      startY.current = null;
    }
  };

  return (
    <div
      className={cn("relative", className)}
      onTouchStart={handleStart}
      onTouchMove={handleMove}
      onTouchEnd={handleEnd}
    >
      <div
        aria-hidden="true"
        className={cn(
          "flex h-0 items-center justify-center overflow-hidden text-xs text-text-muted transition-all",
          (pulling || refreshing) && "h-8",
        )}
      >
        {refreshing ? "Refreshing…" : "Release to refresh"}
      </div>
      {children}
    </div>
  );
}
