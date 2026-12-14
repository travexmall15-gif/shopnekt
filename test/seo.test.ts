import { describe, expect, it } from "vitest";
import { canonicalUrl, organizationJsonLd, websiteJsonLd, serviceJsonLd, publicOpenGraph } from "@/lib/seo";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

describe("SEO foundation", () => {
  it("canonicalizes public paths against the configured origin", () => {
    expect(canonicalUrl("/")).toBe(SITE_URL.replace(/\/$/, ""));
    expect(canonicalUrl("/market")).toBe(`${SITE_URL}/market`);
  });

  it("emits valid Organization and WebSite JSON-LD", () => {
    const org = organizationJsonLd();
    expect(org["@type"]).toBe("Organization");
    expect(org.name).toBe(SITE_NAME);

    const site = websiteJsonLd();
    expect(site["@type"]).toBe("WebSite");
    expect(site.url).toBe(SITE_URL);
  });

  it("emits a Service block with a real canonical URL", () => {
    const svc = serviceJsonLd({ name: "Test Provider", description: "Test", slug: "test-provider" });
    expect(svc["@type"]).toBe("Service");
    expect(svc.url).toContain("/services/test-provider");
  });

  it("builds open-graph metadata with safe fields", () => {
    const og = publicOpenGraph({ title: "Test", description: "Desc", path: "/market" });
    expect(og.title).toContain("Test");
    expect(og.url).toContain("/market");
  });
});
