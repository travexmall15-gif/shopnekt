import * as React from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";

/**
 * Honest "under construction" landing for navigation destinations whose data-backed
 * features are deferred to later implementation phases. Never fabricates content.
 */
export function UnderConstruction({
  title,
  description,
  icon = "loader",
}: {
  title: string;
  description: string;
  icon?: React.ComponentProps<typeof Icon>["name"];
}) {
  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-content flex-1 flex-col gap-6 px-4 py-10">
        <div>
          <div className="mb-3">
            <Badge variant="neutral">Coming in a later phase</Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-text md:text-3xl">{title}</h1>
          <p className="mt-2 max-w-xl text-text-muted">{description}</p>
        </div>

        <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border bg-bg-subtle px-6 py-14 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-text-muted shadow-card">
            <Icon name={icon} size={30} />
          </div>
          <div>
            <p className="text-base font-semibold text-text">This section is under construction</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-text-muted">
              The architecture is in place. Full features arrive with the data-backed
              implementation phases.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex h-12 items-center rounded-full bg-gradient-brand px-6 text-sm font-bold text-white shadow-card transition-all hover:brightness-110"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
