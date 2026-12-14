"use client";

import * as React from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Tabs, type TabItem } from "@/components/ui/tabs";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";

const TABS: TabItem[] = [
  { id: "all", label: "All Groups" },
  { id: "ready", label: "Ready to Buy" },
  { id: "filling", label: "Filling Up" },
];

export default function GroupBuyPage() {
  const [active, setActive] = React.useState("all");

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-content flex-col gap-4 px-4 py-5">
        <Tabs items={TABS} active={active} onChange={setActive} ariaLabel="Group buy filters" />
        <EmptyState
          icon={<Icon name="group" size={32} />}
          title="No group buys yet"
          description="Sellers post group buys at deeper discounts — they appear here once the first shop goes live. The prices shown will be real group prices, not estimates."
          actionLabel="Browse members"
          href="/market"
        />
      </div>
    </AppShell>
  );
}
