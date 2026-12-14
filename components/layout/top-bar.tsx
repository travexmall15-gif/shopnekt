import * as React from "react";
import Link from "next/link";
import { Logo } from "./logo";
import { Icon } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";
import { cn } from "@/lib/utils";

/**
 * Top bar (all viewports) — logo + search + notification bell + menu.
 * Search/bell are intentionally present but inert in Phase 1 (no backend data).
 */
export function TopBar({ onMenuClick, className }: { onMenuClick?: () => void; className?: string }) {
  return (
    <header
      className={cn(
        "sticky top-0 z-40 flex h-16 items-center justify-between gap-4 border-b border-border bg-white/95 px-4 backdrop-blur-sm",
        className,
      )}
    >
      <Link href="/" aria-label="ShopNekt home" className="shrink-0">
        <Logo />
      </Link>

      <div className="hidden flex-1 items-center justify-center md:flex">
        <div className="flex h-11 w-full max-w-md items-center gap-2 rounded-lg border border-border bg-bg-subtle px-3">
          <Icon name="search" size={18} className="text-text-muted" />
          <input
            type="search"
            placeholder="Search shops, products, services…"
            aria-label="Search"
            className="w-full bg-transparent text-base placeholder:text-text-muted focus-visible:outline-none"
          />
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <IconButton label="Notifications">
          <Icon name="bell" size={20} />
        </IconButton>
        <IconButton label="Menu" onClick={onMenuClick}>
          <Icon name="menu" size={20} />
        </IconButton>
      </div>
    </header>
  );
}
