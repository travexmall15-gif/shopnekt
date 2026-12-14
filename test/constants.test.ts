import { describe, expect, it } from "vitest";
import {
  BOTTOM_NAV_ITEMS,
  MARKETS,
  SUPPORTED_LOCALES,
  DEFAULT_LOCALE,
  RTL_LOCALES,
  isRtl,
  SUBSCRIPTION_TIERS,
  BRAND,
} from "@/lib/constants";

describe("navigation + market constants", () => {
  it("has exactly 6 bottom-nav items", () => {
    expect(BOTTOM_NAV_ITEMS).toHaveLength(6);
  });

  it("bottom nav items have unique hrefs and the first is Home", () => {
    const hrefs = BOTTOM_NAV_ITEMS.map((i) => i.href);
    expect(new Set(hrefs).size).toBe(6);
    expect(hrefs[0]).toBe("/");
  });

  it("has the four markets with unique slugs", () => {
    expect(MARKETS).toHaveLength(4);
    expect(new Set(MARKETS.map((m) => m.slug)).size).toBe(4);
  });

  it("subscription tiers all have integer TZS prices", () => {
    for (const tier of SUBSCRIPTION_TIERS) {
      expect(Number.isInteger(tier.price_tzs)).toBe(true);
      expect(tier.price_tzs).toBeGreaterThan(0);
    }
  });
});

describe("locales", () => {
  it("supports en, sw, ar with en as default", () => {
    expect(SUPPORTED_LOCALES).toEqual(["en", "sw", "ar"]);
    expect(DEFAULT_LOCALE).toBe("en");
  });

  it("treats only Arabic as RTL", () => {
    expect(RTL_LOCALES).toContain("ar");
    expect(isRtl("ar")).toBe(true);
    expect(isRtl("en")).toBe(false);
    expect(isRtl("sw")).toBe(false);
  });
});

describe("brand tokens", () => {
  it("uses the required brand hex values", () => {
    expect(BRAND.pink).toBe("#e6007a");
    expect(BRAND.purple).toBe("#6a0dad");
  });
});
