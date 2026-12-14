import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";

/**
 * Robots — allow public routes; disallow private/account/admin surfaces.
 * (Sitemap is listed for public discovery.)
 */
export default function robots(): MetadataRoute.Robots {
  const origin = (SITE_URL || "").replace(/\/$/, "");
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/profile",
          "/settings",
          "/dashboard",
          "/admin",
          "/orders",
          "/preferred-shops",
          "/messages",
          "/notifications",
          "/checkout",
          "/onboarding",
          "/start-selling",
          "/auth/",
        ],
      },
    ],
    sitemap: origin ? `${origin}/sitemap.xml` : undefined,
  };
}
