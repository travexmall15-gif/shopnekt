/**
 * ShopNekt — SEO & structured data helpers (PRD §Y, TAD §19).
 *
 * Rule: only PUBLIC business data may enter public pages, sitemap, robots or
 * structured data. No personal data, no exact addresses/geo.
 */
import { SITE_NAME, SITE_DESCRIPTION, SITE_URL } from "./constants";

export interface PublicPageMeta {
  title: string;
  description: string;
  path: string; // canonical path, e.g. "/market/fashion"
}

/** Canonical URL for a public page (origin-anchored, no trailing slash). */
export function canonicalUrl(path: string): string {
  const origin = (SITE_URL || "").replace(/\/$/, "");
  if (!origin) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${origin}${normalized === "/" ? "" : normalized}` || origin;
}

/** Build a schema.org Organization JSON-LD block. */
export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    logo: `${SITE_URL}/icons/icon.svg`,
    sameAs: [] as string[],
  };
}

/** Build a schema.org WebSite JSON-LD block (sitelinks-search-box optional). */
export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    inLanguage: "en",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/market?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

/** Build a schema.org Service / Product-ish block for PUBLIC business pages. */
export function serviceJsonLd(opts: { name: string; description: string; slug: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: opts.name,
    description: opts.description,
    url: canonicalUrl(`/services/${opts.slug}`),
    provider: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
  };
}

/** Open-graph + twitter meta defaults for public pages. */
export function publicOpenGraph(meta: PublicPageMeta) {
  return {
    title: `${meta.title} | ${SITE_NAME}`,
    description: meta.description,
    url: canonicalUrl(meta.path),
    siteName: SITE_NAME,
    type: "website" as const,
    locale: "en_US",
  };
}
