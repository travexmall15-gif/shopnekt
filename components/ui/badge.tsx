import * as React from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant = "brand" | "success" | "warning" | "danger" | "neutral" | "pending";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

/** Pill status badge — "Active"/"Pending"/"Sold out" etc. Never emoji. */
export function Badge({ variant = "neutral", className, children, ...props }: BadgeProps) {
  const variants: Record<BadgeVariant, string> = {
    brand: "text-brand-purple bg-brand-pink/10",
    success: "bg-success/10 text-success",
    warning: "bg-warning/10 text-warning",
    danger: "bg-danger/10 text-danger",
    neutral: "bg-bg-subtle text-text-muted",
    pending: "bg-warning/10 text-warning",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-pill px-2.5 py-1 text-xs font-semibold",
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
