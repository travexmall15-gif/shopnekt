/**
 * Public shop repository — restricted public view (field allow-list).
 * Never returns exact address/geo/PII (see PRD §7 / Database Design §16).
 */
import { ok, unconfigured, fail, isBackendConfigured, toSafeMessage, type RepositoryResult } from "./types";
import type { PublicShopView } from "@/types/database";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getPublicShopBySlug(slug: string): Promise<RepositoryResult<PublicShopView | null>> {
  if (!isBackendConfigured()) return unconfigured();
  try {
    const client = await createSupabaseServerClient();
    if (!client) return unconfigured();
    const { data, error } = await client
      .from("shops")
      .select("id, name, slug, logo_url, cover_url, description, address_city")
      .eq("slug", slug)
      .eq("status", "active")
      .limit(1)
      .maybeSingle();
    if (error) return fail(toSafeMessage("Shop", error));
    if (!data) return ok(null);
    const row = data as Record<string, unknown>;
    return ok({
      id: String(row.id ?? ""),
      name: String(row.name ?? ""),
      slug: String(row.slug ?? ""),
      logo_url: (row.logo_url as string | null) ?? null,
      cover_url: (row.cover_url as string | null) ?? null,
      description: (row.description as string | null) ?? null,
      category_ids: [],
      address_city: (row.address_city as string | null) ?? null,
    });
  } catch (error) {
    return fail(toSafeMessage("Shop", error));
  }
}
