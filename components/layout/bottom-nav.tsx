"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BOTTOM_NAV_ITEMS } from "@/lib/constants";
import { Icon, type IconName } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

/**
 * Mobile bottom navigation — fixed white bar, 6 items (Home, Vybe, Market, Flash
 * Deals, Group Buy, Messages). Active item = pink→purple gradient color.
 * Hidden on md+ (top bar + desktop footer carry navigation there).
 */
export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 flex h-16 items-center justify-around border-t border-border bg-white/95 backdrop-blur-sm md:hidden"
    >
      {BOTTOM_NAV_ITEMS.map((item) => {
        const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-[44px] flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors",
              active ? "text-gradient-brand" : "text-text-muted",
            )}
          >
            <span
              className={cn(
                "flex h-7 w-12 items-center justify-center rounded-full transition-colors",
                active && "bg-brand-pink/10",
              )}
            >
              <Icon name={item.icon as IconName} size={21} className={active ? "text-brand-pink" : "text-text-muted"} />
            </span>
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
