"use client";

import * as React from "react";
import Link from "next/link";
import { Logo } from "./logo";
import { Icon } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";
import { cn } from "@/lib/utils";

/**
 * Top bar — logo left, search center, bell + menu right (per PRD §6-A and the
 * official reference images). Search input expands on mobile; bell has an
 * unread indicator ONLY when the backend reports unread state (V1: hidden).
 */
export function TopBar({ onMenuClick, className }: { onMenuClick?: () => void; className?: string }) {
  const [mobileSearch, setMobileSearch] = React.useState(false);
  const searchRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (mobileSearch) searchRef.current?.focus();
  }, [mobileSearch]);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 flex h-16 items-center justify-between gap-3 border-b border-border bg-white/95 px-4 backdrop-blur-sm",
        className,
      )}
    >
      <Link href="/" aria-label="ShopNekt home" className="shrink-0">
        <Logo />
      </Link>

      <div className="hidden flex-1 items-center justify-center md:flex">
        <label className="flex h-11 w-full max-w-md items-center gap-2 rounded-lg border border-border bg-bg-subtle px-3">
          <Icon name="search" size={18} className="shrink-0 text-text-muted" />
          <input
            type="search"
            placeholder="Search shops, products, services…"
            aria-label="Search"
            className="w-full bg-transparent text-base placeholder:text-text-muted focus-visible:outline-none"
          />
        </label>
      </div>

      <div className="flex shrink-0 items-center gap-0.5">
        <IconButton label="Search" className="md:hidden" onClick={() => setMobileSearch((v) => !v)}>
          <Icon name="search" size={20} />
        </IconButton>
        <Link href="/notifications" aria-label="Notifications" className="relative inline-flex">
          <IconButton label="Notifications">
            <Icon name="bell" size={20} />
          </IconButton>
          {/* Unread indicator hidden — only rendered when the backend reports unread == true */}
        </Link>
        <IconButton label="Menu" onClick={onMenuClick}>
          <Icon name="menu" size={20} />
        </IconButton>
      </div>

      {/* Mobile expanding search row */}
      {mobileSearch && (
        <div className="absolute inset-x-0 top-16 z-40 border-b border-border bg-white px-4 py-2 md:hidden">
          <label className="flex h-11 items-center gap-2 rounded-lg border border-border bg-bg-subtle px-3">
            <Icon name="search" size={18} className="shrink-0 text-text-muted" />
            <input
              ref={searchRef}
              type="search"
              placeholder="Search shops, products, services…"
              aria-label="Search"
              className="w-full bg-transparent text-base placeholder:text-text-muted focus-visible:outline-none"
            />
          </label>
        </div>
      )}
    </header>
  );
}
