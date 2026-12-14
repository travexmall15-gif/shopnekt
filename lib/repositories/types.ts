/**
 * ShopNekt — repository/service abstraction layer.
 *
 * Contract-first: every repository returns an honest `RepositoryResult`.
 * - `ok`        → data retrieved (real or empty)
 * - `unconfigured` → Supabase is not configured / backend not connected
 * - `error`     → retrieval failed (with a safe, user-facing message)
 *
 * Repositories NEVER invent, fabricate or estimate data. When the backend is
 * unavailable the caller must render an honest empty/pending state.
 *
 * All server-side code paths go through these functions; pages must not
 * call Supabase clients directly.
 */

export type RepositoryResult<T> =
  | { status: "ok"; data: T }
  | { status: "unconfigured" }
  | { status: "error"; message: string };

/** True when the Supabase backend is configured (env present). */
export function isBackendConfigured(): boolean {
  return (
    (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim().length > 0 &&
    (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim().length > 0
  );
}

/** Map a thrown error into a safe user-facing message (never leak internals). */
export function toSafeMessage(prefix: string, error: unknown): string {
  const safe =
    error instanceof Error && error.message && error.message.length < 200 ? error.message : undefined;
  return safe ? `${prefix}: ${safe}` : `${prefix}`;
}

export function ok<T>(data: T): RepositoryResult<T> {
  return { status: "ok", data };
}

export function unconfigured<T = never>(): RepositoryResult<T> {
  return { status: "unconfigured" };
}

export function fail<T = never>(message: string): RepositoryResult<T> {
  return { status: "error", message };
}
