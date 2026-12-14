"use client";

import * as React from "react";
import { LOCALE_LABELS, DEFAULT_LOCALE, resolveLocale, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "shopnekt.locale";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getSnapshot(): Locale {
  try {
    return resolveLocale(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return DEFAULT_LOCALE;
  }
}

function getServerSnapshot(): Locale {
  return DEFAULT_LOCALE;
}

/**
 * Language switcher — honest, not a fabricated catalogue.
 * V1 supports all registered locales as English-fallback; Arabic flips RTL.
 * Persisted per-device via localStorage (NOT an auth store).
 */
export function LanguageSwitcher({ className }: { className?: string }) {
  const locale = React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const apply = (next: Locale) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* no-op */
    }
    // Refresh the external-store view.
    window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY, newValue: next }));
    applyDocumentLocale(next);
  };

  // Keep <html lang/dir> in sync with the stored preference.
  React.useEffect(() => {
    applyDocumentLocale(locale);
  }, [locale]);

  return (
    <div role="group" aria-label="Language" className={cn("inline-flex rounded-full border border-border bg-white p-1", className)}>
      {(Object.keys(LOCALE_LABELS) as Locale[]).map((code) => (
        <button
          key={code}
          type="button"
          aria-pressed={locale === code}
          onClick={() => apply(code)}
          className={cn(
            "inline-flex h-9 items-center rounded-full px-3.5 text-xs font-semibold transition-colors",
            locale === code ? "bg-gradient-brand text-white" : "text-text-muted hover:bg-bg-subtle",
          )}
        >
          {LOCALE_LABELS[code]}
        </button>
      ))}
    </div>
  );
}

function applyDocumentLocale(locale: Locale) {
  const dir = locale === "ar" ? "rtl" : "ltr";
  document.documentElement.setAttribute("lang", locale);
  document.documentElement.setAttribute("dir", dir);
}
