import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * ShopNekt splash screen — white surface, gradient rounded-square S,
 * two animated dots, qnex360 wordmark at the bottom.
 * Decorative — reflects the approved splash design reference.
 */
export function Splash({
  wordmark = "qnex360",
  showWordmark = true,
  className,
}: {
  wordmark?: string;
  showWordmark?: boolean;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-label="Loading ShopNekt"
      className={cn("relative flex h-dvh w-full flex-col items-center justify-center bg-white", className)}
    >
      <svg
        width="120"
        height="120"
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="48" height="48" rx="11" fill="url(#splash-grad)" />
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
        <circle cx="32.5" cy="15.5" r="2.4" fill="#ffffff" />
        <defs>
          <linearGradient id="splash-grad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop stopColor="#E6007A" />
            <stop offset="1" stopColor="#6A0DAD" />
          </linearGradient>
        </defs>
      </svg>

      <div className="mt-8 flex items-center gap-2.5" aria-hidden="true">
        <span className="splash-dot h-2.5 w-2.5 rounded-full bg-brand-purple" />
        <span className="splash-dot h-2.5 w-2.5 rounded-full bg-brand-purple/30" />
      </div>

      {showWordmark && (
        <span className="absolute bottom-10 text-base font-semibold tracking-wide text-brand-purple">
          {wordmark}
        </span>
      )}
    </div>
  );
}
