import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** Simple footer — brand + small links. The `qnex360` wordmark appears here per spec. */
export function Footer({ className }: { className?: string }) {
  return (
    <footer className={cn("border-t border-border bg-white py-6", className)}>
      <div className="mx-auto flex w-full max-w-content flex-col items-center gap-2 px-4 text-center">
        <span className="text-sm font-semibold text-text">ShopNekt</span>
        <p className="text-xs text-text-muted">
          An integrated social-commerce marketplace — by QNEX360
        </p>
        <nav aria-label="Footer" className="mt-2 flex flex-wrap items-center justify-center gap-4 text-xs text-text-muted">
          <Link href="/" className="hover:text-text">Home</Link>
          <Link href="/group-buy" className="hover:text-text">Group Buy</Link>
          <Link href="/login" className="hover:text-text">Login</Link>
        </nav>
      </div>
    </footer>
  );
}
