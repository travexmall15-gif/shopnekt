import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * ShopNekt logo — Concept 3 (flowing S-shaped symbol).
 * Icon: white S on purple rounded-square background.
 * Wordmark: "ShopNekt" in Inter. No emoji, no images required.
 */
export function Logo({
  size = 40,
  showWordmark = true,
  className,
  light = false,
}: {
  size?: number;
  showWordmark?: boolean;
  className?: string;
  light?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="48" height="48" rx="12" fill="#6A0DAD" />
        <path
          d="M30.5 14.5c1.2 0 2.5.4 3.5 1.2 1.4 1.1 2.1 2.7 2.1 4.6 0 2.1-1.3 3.4-3.5 4.1-2.6 1-7.4 2.1-7.4 5.6 0 2 1.4 3.3 3.8 3.9 1.8.4 3.3.2 4.7-.6l2.6-1.5"
          stroke="#ffffff"
          strokeWidth="3.4"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M17.5 33.5c-1.2 0-2.5-.4-3.5-1.2-1.4-1.1-2.1-2.7-2.1-4.6 0-2.1 1.3-3.4 3.5-4.1 2.6-1 7.4-2.1 7.4-5.6 0-2-1.4-3.3-3.8-3.9"
          stroke="#ffffff"
          strokeWidth="3.4"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="32.5" cy="15.5" r="2.4" fill="#E6007A" />
      </svg>
      {showWordmark && (
        <span
          className={cn(
            "text-lg font-bold tracking-tight",
            light ? "text-white" : "text-text",
          )}
        >
          ShopNekt
        </span>
      )}
    </span>
  );
}
