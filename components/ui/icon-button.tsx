import * as React from "react";
import { cn } from "@/lib/utils";

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string; // required — aria-label for accessibility
  size?: "md" | "lg";
}

/** Icon-only button — 44px touch target (design system). */
export function IconButton({ label, size = "md", className, children, ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        "inline-flex items-center justify-center rounded-lg text-text transition-colors hover:bg-bg-subtle focus-visible:outline-none",
        size === "md" ? "h-11 w-11" : "h-12 w-12",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
