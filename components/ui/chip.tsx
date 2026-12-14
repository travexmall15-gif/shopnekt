import * as React from "react";
import { cn } from "@/lib/utils";

/** Category/filter chip — subtle bg, pill shape. */
export function Chip({ className, children, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn("inline-flex items-center rounded-pill bg-bg-subtle px-3 py-1 text-sm text-text-muted", className)}
      {...props}
    >
      {children}
    </span>
  );
}
