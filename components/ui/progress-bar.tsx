import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Determinate progress bar — for V1 subscription/verification rendering only.
 * Integer input 0–100; anything out of range is clamped.
 */
export function ProgressBar({
  value,
  label,
  className,
}: {
  value: number;
  label?: string;
  className?: string;
}) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div className={cn("w-full", className)}>
      {label && <p className="mb-1 text-xs font-medium text-text-muted">{label}</p>}
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 w-full overflow-hidden rounded-full bg-bg-subtle"
      >
        <div
          className="h-full rounded-full bg-gradient-brand transition-[width]"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
