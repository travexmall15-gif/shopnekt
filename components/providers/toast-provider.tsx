"use client";

import * as React from "react";
import { ToastList, type ToastVariant, type ToastItem } from "@/components/ui/toast";

interface ToastContextValue {
  showToast: (variant: ToastVariant, message: string, durationMs?: number) => void;
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

/**
 * Toast provider — simple, emoji-free, accessible notifications.
 * Mounted once at the root; `useToast()` gives pages/components a `showToast()`.
 */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<ToastItem[]>([]);

  const remove = React.useCallback((id: string) => {
    setItems((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = React.useCallback(
    (variant: ToastVariant, message: string, durationMs = 4000) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setItems((prev) => [...prev, { id, variant, message, durationMs }]);
      if (durationMs > 0) {
        setTimeout(() => remove(id), durationMs);
      }
    },
    [remove],
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <ToastList items={items} onDismiss={remove} />
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = React.useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a <ToastProvider>");
  }
  return ctx;
}
