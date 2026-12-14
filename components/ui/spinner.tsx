import * as React from "react";
import { cn } from "@/lib/utils";

export interface SpinnerProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  label?: string;
}

/** Lightweight brand-color spinner (never emoji). */
export function Spinner({ className, size = "md", label = "Loading" }: SpinnerProps) {
  const sizeClass = {
    sm: "h-4 w-4",
    md: "h-6 w-6",
    lg: "h-9 w-9",
  }[size];

  return (
    <div
      role="status"
      aria-label={label}
      className={cn("inline-flex items-center justify-center", sizeClass, className)}
    >
      <svg viewBox="0 0 24 24" fill="none" className="h-full w-full animate-spin" aria-hidden="true">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.2" />
        <path
          d="M21 12a9 9 0 0 0-9-9"
          stroke="url(#shopnekt-spin-gradient)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <defs>
          <linearGradient id="shopnekt-spin-gradient" x1="0" y1="0" x2="24" y2="24">
            <stop offset="0%" stopColor="#e6007a" />
            <stop offset="100%" stopColor="#6a0dad" />
          </linearGradient>
        </defs>
      </svg>
      <span className="sr-only">{label}</span>
    </div>
  );
}
