import { describe, expect, it } from "vitest";
import { DEFAULT_LOCALE, SUPPORTED_LOCALES, resolveLocale, isRtl, isLocale } from "@/lib/i18n";
import { t } from "@/lib/i18n/translate";
import { dictionary } from "@/lib/i18n/dictionary";

describe("i18n foundation", () => {
  it("registers the approved locales", () => {
    expect(SUPPORTED_LOCALES).toContain("en");
    expect(SUPPORTED_LOCALES).toContain("sw");
    expect(SUPPORTED_LOCALES).toContain("ar");
    expect(DEFAULT_LOCALE).toBe("en");
  });

  it("marks Arabic as RTL and everything else LTR", () => {
    expect(isRtl("ar")).toBe(true);
    expect(isRtl("en")).toBe(false);
    expect(isRtl("sw")).toBe(false);
  });

  it("resolves unknown/empty locales honestly to English", () => {
    expect(resolveLocale("fr")).toBe("en");
    expect(resolveLocale("")).toBe("en");
    expect(resolveLocale(null)).toBe("en");
    expect(resolveLocale("ar-EG")).toBe("ar");
    expect(isLocale("sw")).toBe(true);
  });

  it("falls back to English for unavailable locales and never invents copy", () => {
    const enValue = t("nav.home", "en");
    expect(enValue).toBe(dictionary["nav.home"]);
    expect(t("nav.home", "sw")).toBe(enValue);
    expect(t("nav.home", "ar")).toBe(enValue);
  });
});
