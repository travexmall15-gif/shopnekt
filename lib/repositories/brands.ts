/**
 * Brand Showcase repository — active paid brands shown in the carousel.
 *
 * Data contract (see docs/SHOPNEKT_DATABASE_DESIGN.md §8):
 *   brand_showcases × brand_showcase_placements (active derived:
 *   payment verified AND now() within [start_ts, end_ts]).
 *
 * Returns honest `unconfigured` when the backend is not connected.
 */
import { ok, unconfigured, fail, isBackendConfigured, toSafeMessage, type RepositoryResult } from "./types";
import type { PublicBrandView } from "@/types/database";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function listActiveBrands(): Promise<RepositoryResult<PublicBrandView[]>> {
  if (!isBackendConfigured()) return unconfigured();
  try {
    const client = await createSupabaseServerClient();
    if (!client) return unconfigured();
    const { data, error } = await client.rpc?.("active_brands"); // restricted view — not yet live
    if (error) return fail(toSafeMessage("Brands", error));
    const rows = (data ?? []) as Array<Record<string, unknown>>;
    const brands: PublicBrandView[] = rows.map((r) => ({
      id: String(r.id ?? ""),
      name: String(r.name ?? ""),
      logo_url: (r.logo_url as string | null) ?? null,
      description: (r.description as string | null) ?? null,
    }));
    return ok(brands);
  } catch (error) {
    return fail(toSafeMessage("Brands", error));
  }
}
