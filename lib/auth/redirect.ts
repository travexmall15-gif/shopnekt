/**
 * Safe same-origin redirect-target validation.
 *
 * Used by the auth callback before forwarding the user to a post-auth URL.
 * Anything that does not resolve to the application origin falls back to "/".
 *
 * Guarantees:
 *  - Absolute external URLs are rejected (origin comparison).
 *  - Protocol-relative URLs ("//evil.com") are rejected (origin comparison).
 *  - Backslash smuggling ("/\\evil.com") is rejected (WHATWG treats backslashes
 *    as slashes → resolved origin is not the application origin).
 *  - Missing/blank/unparsable input falls back to "/".
 */

/**
 * Returns a same-origin path (with query + hash) for `next`, or "/" when the
 * input is missing, empty, unparsable, or resolves to a different origin.
 *
 * `origin` is the application origin used for resolution (e.g. the origin of
 * the incoming request URL). Pass an empty string to treat the request as
 * unconfigured — every input then falls back to "/".
 */
export function safeRedirectPath(next: string | null | undefined, origin: string): string {
  if (!next || !origin) return "/";

  const trimmed = next.trim();
  if (!trimmed) return "/";

  let resolved: URL;
  try {
    resolved = new URL(trimmed, origin);
  } catch {
    return "/";
  }

  // The resolved URL must be same-origin with the application.
  // This rejects absolute external URLs, protocol-relative URLs, and
  // backslash-smuggled hosts (WHATWG treats backslashes as "/").
  if (resolved.origin !== origin) return "/";

  return resolved.pathname + resolved.search + resolved.hash;
}
