"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./logo";
import { Icon, type IconName } from "@/components/ui/icon";
import { BOTTOM_NAV_ITEMS } from "@/lib/constants";
import { LanguageSwitcher } from "./language-switcher";
import { cn } from "@/lib/utils";

/**
 * Slide-in menu drawer — 6 nav items + account entries + language switcher.
 * Every entry links to a real destination.
 */
export function MenuDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      className="fixed inset-0 z-50"
    >
      <div
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="drawer-in absolute right-0 top-0 flex h-full w-full max-w-xs flex-col bg-white shadow-elevated">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <Logo size={32} />
          <button
            type="button"
            aria-label="Close menu"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-text-muted hover:bg-bg-subtle hover:text-text"
          >
            <Icon name="close" size={20} />
          </button>
        </div>

        <nav aria-label="Drawer" className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="flex flex-col gap-1">
            {BOTTOM_NAV_ITEMS.map((item) => {
              const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onClose}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-bg-subtle",
                      active ? "bg-brand-pink/5 text-brand-pink" : "text-text",
                    )}
                  >
                    <Icon name={item.icon as IconName} size={20} />
                    {item.label}
                    {active && <Icon name="chevronRight" size={16} className="ml-auto opacity-60" />}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-4 border-t border-border pt-4">
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
              Account
            </p>
            <Link
              href="/profile"
              onClick={onClose}
              className="flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-text transition-colors hover:bg-bg-subtle"
            >
              <Icon name="profile" size={20} />
              Profile
            </Link>
            <Link
              href="/settings"
              onClick={onClose}
              className="flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-text transition-colors hover:bg-bg-subtle"
            >
              <Icon name="settings" size={20} />
              Settings
            </Link>
            <Link
              href="/dashboard"
              onClick={onClose}
              className="flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-text transition-colors hover:bg-bg-subtle"
            >
              <Icon name="shop" size={20} />
              Seller Dashboard
            </Link>
            <Link
              href="/login"
              onClick={onClose}
              className="mt-1 flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-text transition-colors hover:bg-bg-subtle"
            >
              <Icon name="user" size={20} />
              Sign in
            </Link>
          </div>

          <div className="mt-4 border-t border-border pt-4">
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
              Language
            </p>
            <LanguageSwitcher className="mx-3" />
          </div>
        </nav>

        <div className="border-t border-border px-5 py-3">
          <p className="text-center text-xs text-text-muted">by qnex360</p>
        </div>
      </div>
    </div>
  );
}
