import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Star rating — read-only display of an integer/half-integer score.
 * Used ONLY in contexts where real ratings exist; V1 renders real ratings, not placeholders.
 */
export function Rating({
  value,
  label,
  size = 16,
  className,
}: {
  value: number; // 0–5, may be 0.5 steps
  label?: string;
  size?: number;
  className?: string;
}) {
  const clamped = Math.min(5, Math.max(0, value));
  const full = Math.floor(clamped);
  const half = clamped - full >= 0.5;
  return (
    <span
      className={cn("inline-flex items-center gap-0.5", className)}
      role="img"
      aria-label={label ?? `Rated ${clamped.toFixed(1)} out of 5`}
    >
      {Array.from({ length: 5 }).map((_, i) => {
        const isFull = i < full;
        const isHalf = !isFull && i === full && half;
        return (
          <svg
            key={i}
            width={size}
            height={size}
            viewBox="0 0 24 24"
            aria-hidden="true"
            className={isFull || isHalf ? "text-warning" : "text-text-muted/40"}
          >
            {isFull ? (
              <path fill="currentColor" d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.6z" />
            ) : isHalf ? (
              <path
                fill="currentColor"
                d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.6z"
                opacity="0.5"
              />
            ) : (
              <path
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.6z"
              />
            )}
          </svg>
        );
      })}
    </span>
  );
}
