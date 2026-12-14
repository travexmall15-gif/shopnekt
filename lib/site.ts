/**
 * Site configuration — validated, explicit reads.
 *
 * Anything that silently falls back to a hardcoded production domain must be
 * replaced with an explicit "unconfigured" state so configuration problems
 * surface loudly instead of redirecting auth flows to a wrong origin.
 */

/**
 * Returns the configured site origin (e.g. "https://app.example.com") or null
 * when NEXT_PUBLIC_SITE_URL is missing, blank, unparsable, or not an http(s)
 * origin.
 */
export function getConfiguredSiteUrl(): string | null {
  const raw = process.env.NEXT_PUBLIC_SITE_URL;
  if (!raw || !raw.trim()) return null;

  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") return null;

  return url.origin;
}
