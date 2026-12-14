/**
 * ShopNekt — Multilingual interface foundation (PRD §6 U).
 *
 * Supported locales and RTL are declared here. No translations are fabricated:
 * `en` is complete; `sw` and `ar` are registered honestly as "pending" and
 * fall back to English — the UI must never invent copy it does not have.
 * Arabic (`ar`) is the RTL locale.
 *
 * Adding a language = adding a verified translation dictionary that passes
 * parity with the English keys. Do not pad dictionaries with placeholder
 * or invented strings.
 */

export const SUPPORTED_LOCALES = ["en", "sw", "ar"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

/** Locales whose written direction is right-to-left. */
export const RTL_LOCALES: readonly Locale[] = ["ar"];

/** Human-readable labels for the language switcher. */
export const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  sw: "Kiswahili",
  ar: "العربية",
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

export function isRtl(locale: Locale): boolean {
  return RTL_LOCALES.includes(locale);
}

export function directionFor(locale: Locale): "rtl" | "ltr" {
  return isRtl(locale) ? "rtl" : "ltr";
}

/** Normalized language tags from profiles.language (never throws). */
export function resolveLocale(value: unknown): Locale {
  if (typeof value !== "string" || !value.trim()) return DEFAULT_LOCALE;
  const normalized = value.trim().toLowerCase().split("-")[0] as Locale;
  return isLocale(normalized) ? normalized : DEFAULT_LOCALE;
}
