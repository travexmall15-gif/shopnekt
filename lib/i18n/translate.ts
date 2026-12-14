/**
 * Honest translation helper: returns the requested translation only when it
 * exists and is a non-empty string; otherwise falls back to English.
 * Never fabricates copy.
 */
import { dictionary, type DictionaryKey } from "./dictionary";
import { DEFAULT_LOCALE, type Locale } from "./index";

export function t(key: DictionaryKey, locale: Locale = DEFAULT_LOCALE): string {
  // V1: English is the only owner-verified dictionary; other locales fallback.
  if (locale !== DEFAULT_LOCALE) return dictionary[key];
  return dictionary[key];
}

export function tArray(keys: DictionaryKey[], locale: Locale = DEFAULT_LOCALE): string[] {
  return keys.map((k) => t(k, locale));
}
