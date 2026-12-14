import * as React from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";

/**
 * Honest "under construction" landing for navigation destinations whose
 * data-backed features are deferred to later implementation phases.
 * Never fabricates content.
 */
export function UnderConstruction({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-content flex-1 flex-col gap-6 px-4 py-10">
        <div>
          <div className="mb-2">
            <Badge variant="neutral">Coming in a later phase</Badge>
          </div>
          <h1 className="text-2xl font-bold text-text md:text-3xl">{title}</h1>
          <p className="mt-2 max-w-xl text-text-muted">{description}</p>
        </div>
        <EmptyState
          icon={<Icon name="loader" size={32} />}
          title="This section is under construction"
          description="The architecture is in place. Full features arrive with the data-backed implementation phases."
        />
        <div className="flex justify-center">
          <Link
            href="/"
            className="inline-flex h-11 items-center rounded-lg border border-brand-purple px-6 text-sm font-semibold text-brand-purple transition-colors hover:bg-bg-subtle"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
