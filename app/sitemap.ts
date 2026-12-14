import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";

/**
 * Public sitemap — only public, allow-listed routes. Never includes private
 * account/dashboard/admin pages (see robots.ts for disallowed paths).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const origin = (SITE_URL || "").replace(/\/$/, "");
  const now = new Date();
  const publicPaths = [
    "/",
    "/market",
    "/market/fashion",
    "/market/electronics",
    "/market/vehicle",
    "/market/home-living",
    "/services",
    "/vybe",
    "/flash-deals",
    "/group-buy",
    "/brands",
    "/ai",
  ];
  return publicPaths.map((path) => ({
    url: `${origin}${path === "/" ? "" : path}` || origin,
    lastModified: now,
    changeFrequency: path === "/" ? "daily" : "weekly",
    priority: path === "/" ? 1 : 0.7,
  }));
}
