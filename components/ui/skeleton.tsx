import * as React from "react";
import { cn } from "@/lib/utils";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "block" | "text" | "circle" | "card";
  className?: string;
}

/** Shimmer loading block. Never emoji. */
export function Skeleton({ variant = "block", className, ...props }: SkeletonProps) {
  const variantClass = {
    block: "",
    text: "h-4 rounded",
    circle: "rounded-full",
    card: "h-48 rounded-lg",
  }[variant];

  return <div aria-hidden="true" className={cn("skeleton", variantClass, className)} {...props} />;
}

/** Loading row of skeletons — used for feed lists. */
export function SkeletonList({ rows = 3, className }: { rows?: number; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-3", className)} aria-hidden="true">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton variant="circle" className="h-12 w-12 shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton variant="text" className="w-2/3" />
            <Skeleton variant="text" className="w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}
