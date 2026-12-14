import { describe, expect, it, afterEach, vi } from "vitest";
import { getConfiguredSiteUrl } from "@/lib/site";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("getConfiguredSiteUrl", () => {
  it("returns the origin for a valid http(s) URL", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://app.example.com");
    expect(getConfiguredSiteUrl()).toBe("https://app.example.com");
  });

  it("returns the origin and ignores the path", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://app.example.com/nested/path?a=1");
    expect(getConfiguredSiteUrl()).toBe("https://app.example.com");
  });

  it("returns null when the variable is missing", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    expect(getConfiguredSiteUrl()).toBeNull();
  });

  it("returns null when the variable is blank", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "   ");
    expect(getConfiguredSiteUrl()).toBeNull();
  });

  it("returns null when the value cannot be parsed", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "not-a-url");
    expect(getConfiguredSiteUrl()).toBeNull();
  });

  it("returns null when the protocol is not http(s)", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "ftp://app.example.com");
    expect(getConfiguredSiteUrl()).toBeNull();
  });
});
