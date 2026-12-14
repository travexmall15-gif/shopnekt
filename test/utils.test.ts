import { describe, expect, it } from "vitest";
import {
  cn,
  formatTZS,
  formatTZSCompact,
  formatDate,
  isValidTZS,
} from "@/lib/utils";

describe("cn()", () => {
  it("merges truthy class names", () => {
    expect(cn("a", "b", "c")).toBe("a b c");
  });

  it("drops falsy values", () => {
    expect(cn("a", false, null, undefined, "b")).toBe("a b");
  });

  it("returns an empty string for no truthy input", () => {
    expect(cn()).toBe("");
  });
});

describe("formatTZS()", () => {
  it("formats integer amounts with the TZS prefix", () => {
    expect(formatTZS(20_000)).toMatch(/^TZS 20,000$/);
    expect(formatTZS(0)).toMatch(/^TZS 0$/);
    expect(formatTZS(1_000_000)).toMatch(/^TZS 1,000,000$/);
  });

  it("rejects non-integer amounts (prevents float drift in pricing)", () => {
    expect(() => formatTZS(20_000.5)).toThrow();
  });

  it("rejects negative amounts by platform rule", () => {
    expect(() => formatTZS(-1)).toThrow();
  });
});

describe("formatTZSCompact()", () => {
  it("returns empty string for invalid input", () => {
    expect(formatTZSCompact(20.5)).toBe("");
    expect(formatTZSCompact(-1)).toBe("");
  });

  it("formats millions with one decimal", () => {
    expect(formatTZSCompact(1_500_000)).toBe("TZS 1.5M");
  });

  it("formats thousands without decimals when exact", () => {
    expect(formatTZSCompact(20_000)).toBe("TZS 20k");
  });

  it("formats plain amounts under 1000", () => {
    expect(formatTZSCompact(850)).toBe("TZS 850");
  });
});

describe("formatDate()", () => {
  it("returns fallback for null/undefined", () => {
    expect(formatDate(null)).toBe("—");
    expect(formatDate(undefined, "none")).toBe("none");
  });

  it("returns fallback for invalid dates", () => {
    expect(formatDate("not-a-date")).toBe("—");
  });

  it("formats valid dates", () => {
    const out = formatDate("2026-12-14");
    expect(out).toContain("2026");
  });
});

describe("isValidTZS()", () => {
  it("accepts integer non-negative amounts", () => {
    expect(isValidTZS(0)).toBe(true);
    expect(isValidTZS(20_000)).toBe(true);
  });

  it("rejects floats, negatives, and non-numbers", () => {
    expect(isValidTZS(1.5)).toBe(false);
    expect(isValidTZS(-1)).toBe(false);
    expect(isValidTZS("20000")).toBe(false);
    expect(isValidTZS(null)).toBe(false);
  });
});
