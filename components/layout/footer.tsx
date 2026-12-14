import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** Footer — brand + minimal legal links. Every link is a real route. */
export function Footer({ className }: { className?: string }) {
  return (
    <footer className={cn("border-t border-border bg-white py-6", className)}>
      <div className="mx-auto flex w-full max-w-content flex-col items-center gap-2 px-4 text-center">
        <span className="text-sm font-semibold text-text">ShopNekt</span>
        <p className="text-xs text-text-muted">ShopNekt — from QNEX360</p>
        <nav aria-label="Footer" className="mt-2 flex flex-wrap items-center justify-center gap-4 text-xs text-text-muted">
          <Link href="/" className="hover:text-text">Home</Link>
          <Link href="/terms" className="hover:text-text">Terms</Link>
          <Link href="/privacy" className="hover:text-text">Privacy</Link>
          <Link href="/login" className="hover:text-text">Sign in</Link>
        </nav>
      </div>
    </footer>
  );
}
