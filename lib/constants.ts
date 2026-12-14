/**
 * ShopNekt — platform-level constants.
 *
 * All product/brand constants live here so no feature duplicates values.
 * Product requirements: see docs/SHOPNEKT_PRD.md
 */

export const SITE_NAME = "ShopNekt";
export const SITE_NAME_LOWER = "shopnekt";
export const SITE_DESCRIPTION =
  "ShopNekt connects buyers, sellers, and service providers — commerce, social, and business discovery in East Africa.";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "https://shopnekt.vercel.app";

/** Supported locales. `en` and `sw` are primary; Arabic (`ar`) is RTL. */
export const SUPPORTED_LOCALES = ["en", "sw", "ar"] as const;
export const DEFAULT_LOCALE = "en";
export const RTL_LOCALES: readonly string[] = ["ar"];

export function isRtl(locale: string): boolean {
  return RTL_LOCALES.includes(locale);
}

export const DIRECTION = (locale: string): "rtl" | "ltr" => (isRtl(locale) ? "rtl" : "ltr");

/** Top/bottom navigation items (per the approved Homepage spec, PRD §A). */
export const BOTTOM_NAV_ITEMS = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/vybe", label: "Vybe", icon: "vybe" },
  { href: "/market", label: "Market", icon: "market" },
  { href: "/flash-deals", label: "Flash Deals", icon: "flash" },
  { href: "/group-buy", label: "Group Buy", icon: "group" },
  { href: "/messages", label: "Messages", icon: "chat" },
] as const;

/** The four markets (PRD §A). */
export const MARKETS = [
  { slug: "fashion", label: "Fashion", icon: "shirt" },
  { slug: "electronics", label: "Electronics", icon: "cpu" },
  { slug: "vehicle", label: "Vehicle", icon: "car" },
  { slug: "home-living", label: "Home Living", icon: "sofa" },
] as const;

/** Brand token hex values (mirrors design system; CSS vars in app/globals.css). */
export const BRAND = {
  pink: "#e6007a",
  purple: "#6a0dad",
  gradient: "linear-gradient(135deg, #e6007a 0%, #6a0dad 100%)",
  focusRing: "#e6007a",
} as const;

/**
 * ⚠️ PROPOSED — NOT APPROVED BY THE OWNER.
 *
 * The tiers below are a PROPOSED model (see docs/SHOPNEKT_DECISION_LOG.md).
 * No business pricing is approved yet: the subscription tiers, the product
 * boundary, and the activation point are all owner-pending. Do NOT use these
 * values in any customer-facing flow until the owner confirms them.
 * Unused in the V1 UI by design — do not wire them into any flow yet.
 */
export const SUBSCRIPTION_TIERS = [
  { id: "starter", label: "Starter", price_tzs: 20_000, boundary: "≤15 products" },
  { id: "growth", label: "Growth", price_tzs: 30_000, boundary: "≤30 products" },
  { id: "business", label: "Business", price_tzs: 50_000, boundary: "30–50 products" },
  { id: "unlimited_plus", label: "Unlimited Plus", price_tzs: 60_000, boundary: ">50 products" },
] as const;
