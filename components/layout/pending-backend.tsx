import * as React from "react";
import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/icon";

/**
 * Honest, non-fake placeholder for a section that depends on the Supabase backend.
 * Never fabricates data — states exactly what is missing and where to go next.
 */
export function PendingBackend({
  title = "This section needs the backend",
  description = "This area is build-ready and honest about its state. It activates when the ShopNekt Supabase backend is connected (see docs/BACKEND_INTEGRATION.md).",
  icon = "loader",
  ctaLabel = "Back to home",
  ctaHref = "/",
}: {
  title?: string;
  description?: string;
  icon?: IconName;
  ctaLabel?: string;
  ctaHref?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border bg-bg-subtle px-6 py-14 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-text-muted shadow-card">
        <Icon name={icon} size={30} />
      </div>
      <div>
        <p className="text-base font-semibold text-text">{title}</p>
        <p className="mx-auto mt-1 max-w-md text-sm text-text-muted">{description}</p>
      </div>
      <Link
        href={ctaHref}
        className="inline-flex h-12 items-center rounded-full bg-gradient-brand px-6 text-sm font-bold text-white shadow-card transition-all hover:brightness-110"
      >
        {ctaLabel}
      </Link>
    </div>
  );
}
