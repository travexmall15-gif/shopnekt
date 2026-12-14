"use client";

import * as React from "react";
import { TopBar } from "./top-bar";
import { BottomNav } from "./bottom-nav";
import { MenuDrawer } from "./menu-drawer";
import { Footer } from "./footer";
import { cn } from "@/lib/utils";

/**
 * Responsive application shell — TopBar + page + BottomNav (mobile) + Footer
 * (desktop only) + menu drawer. No full-page reloads; navigation state is
 * preserved by Next.js. The shell is a client component so the drawer can
 * react to state; page content is passed as `children` from server pages.
 */
export function AppShell({
  children,
  showBottomNav = true,
  className,
}: {
  children: React.ReactNode;
  showBottomNav?: boolean;
  className?: string;
}) {
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar onMenuClick={() => setDrawerOpen(true)} />
      <main
        id="main-content"
        className={cn(
          "flex-1 w-full",
          showBottomNav && "pb-20 md:pb-6",
          className,
        )}
      >
        {children}
      </main>
      {showBottomNav && <Footer className="hidden md:block" />}
      {showBottomNav && <BottomNav />}
      <MenuDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </div>
  );
}
