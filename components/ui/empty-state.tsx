import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  /** Honest in-app destination (preferred over onAction). */
  href?: string;
  className?: string;
}

/** Empty state — icon + message + optional action. Never emoji. */
export function EmptyState({
  icon,
  title = "Nothing here yet",
  description,
  actionLabel,
  onAction,
  href,
  className,
}: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-3 rounded-lg bg-bg-subtle p-8 text-center", className)}>
      {icon && <div className="text-text-muted" aria-hidden="true">{icon}</div>}
      <h3 className="text-lg font-semibold text-text">{title}</h3>
      {description && <p className="max-w-sm text-sm text-text-muted">{description}</p>}
      {actionLabel && href && (
        <Link
          href={href}
          className="mt-1 inline-flex h-11 items-center rounded-full border border-brand-purple px-6 text-sm font-semibold text-brand-purple transition-colors hover:bg-brand-purple/10"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && !href && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-1 inline-flex h-11 items-center rounded-full border border-brand-purple px-6 text-sm font-semibold text-brand-purple transition-colors hover:bg-brand-purple/10"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
