"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export type ToastVariant = "success" | "error" | "info";

export interface ToastItem {
  id: string;
  variant: ToastVariant;
  message: string;
  durationMs?: number;
}

export interface ToastListProps {
  items: ToastItem[];
  onDismiss: (id: string) => void;
  className?: string;
}

/** Renders toasts top-right. No emoji — icon-led. Auto-dismiss handled by caller. */
export function ToastList({ items, onDismiss, className }: ToastListProps) {
  const icons = {
    success: <CheckCircle2 className="h-5 w-5" aria-hidden="true" />,
    error: <AlertCircle className="h-5 w-5" aria-hidden="true" />,
    info: <Info className="h-5 w-5" aria-hidden="true" />,
  } as const;

  const colors: Record<ToastVariant, string> = {
    success: "border-success bg-success/10 text-success",
    error: "border-danger bg-danger/10 text-danger",
    info: "border-brand-purple bg-brand-purple/10 text-brand-purple",
  };

  return (
    <div
      role="region"
      aria-label="Notifications"
      className={cn("pointer-events-none fixed inset-x-4 top-4 z-50 flex flex-col items-end gap-2", className)}
    >
      {items.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={cn(
            "pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-lg border px-4 py-3 text-sm shadow-elevated",
            colors[toast.variant],
          )}
        >
          <span className="mt-0.5 shrink-0" aria-hidden="true">{icons[toast.variant]}</span>
          <span className="flex-1 font-medium text-text">{toast.message}</span>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => onDismiss(toast.id)}
            className="shrink-0 text-text-muted transition-colors hover:text-text"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
