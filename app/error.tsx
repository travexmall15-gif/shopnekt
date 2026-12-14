"use client";

import * as React from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  // Log/report in production — kept local for V1.
  console.error("[shopnekt] route error:", error);

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-content flex-1 flex-col items-center justify-center gap-6 px-4 py-16 text-center">
        <EmptyState
          icon={<Icon name="close" size={32} />}
          title="Something went wrong"
          description="An unexpected error occurred. Please try again — if it persists, contact support."
        />
        <Button onClick={reset} size="lg">Try again</Button>
      </div>
    </AppShell>
  );
}
