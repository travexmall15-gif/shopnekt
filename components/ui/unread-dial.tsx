import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Unread count dial/badge — number bubble on an icon. Hidden when count is 0.
 */
export function UnreadDial({
  count,
  max = 9,
  className,
}: {
  count: number;
  max?: number;
  className?: string;
}) {
  if (count <= 0) return null;
  const label = count > max ? `${max}+` : String(count);
  return (
    <span
      aria-label={`${count} unread`}
      className={cn(
        "absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-pink px-1 text-[10px] font-bold text-white",
        className,
      )}
    >
      {label}
    </span>
  );
}
