import * as React from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  elevated?: boolean;
  interactive?: boolean;
}

/** White surface card — subtle shadow, radius lg, padding 16. */
export function Card({ className, elevated = false, interactive = false, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "bg-surface rounded-lg border border-border p-4 transition-shadow",
        elevated ? "shadow-elevated" : "shadow-card",
        interactive && "hover:shadow-elevated cursor-pointer",
        className,
      )}
      {...props}
    />
  );
}
