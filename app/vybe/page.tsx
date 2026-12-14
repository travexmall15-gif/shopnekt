"use client";

import * as React from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Tabs, type TabItem } from "@/components/ui/tabs";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";

const TABS: TabItem[] = [
  { id: "all", label: "All Posts" },
  { id: "photos", label: "Photos" },
  { id: "reels", label: "Reels" },
];

export default function VybePage() {
  const [active, setActive] = React.useState("all");

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-content flex-col gap-4 px-4 py-5">
        <h1 className="text-2xl font-bold tracking-tight text-text">Vybe</h1>
        <Tabs items={TABS} active={active} onChange={setActive} ariaLabel="Vybe filters" />
        <EmptyState
          icon={<Icon name="vybe" size={32} />}
          title={`No ${TABS.find((t) => t.id === active)?.label.toLowerCase() ?? "posts"} yet`}
          description="Vybe activates once brands and sellers publish posts. Real content appears here."
          actionLabel="Explore the market"
          href="/market"
        />
      </div>
    </AppShell>
  );
}
