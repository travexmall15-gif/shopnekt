/**
 * Find-Services repository — nearby service providers (public, restricted view).
 *
 * Contract: only approved + provisioned providers (see PRD §I). Public list shows
 * coarse location only (city) — never exact address/geo. Requires location
 * preference (country/city fallback when denied) — see PRD §I.
 */
import { ok, unconfigured, fail, isBackendConfigured, toSafeMessage, type RepositoryResult } from "./types";
import type { ServiceProvider } from "@/types/database";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface ServiceProviderSearchOptions {
  categorySlug?: string;
  city?: string | null;
  country?: string | null;
  limit?: number;
}

export async function listServiceProviders(opts: ServiceProviderSearchOptions = {}): Promise<RepositoryResult<ServiceProvider[]>> {
  if (!isBackendConfigured()) return unconfigured();
  const { categorySlug, city, limit = 24 } = opts;
  try {
    const client = await createSupabaseServerClient();
    if (!client) return unconfigured();
    let query = client
      .from("service_providers")
      .select("id, owner_id, category_id, business_name, slug, description, address_city, status, photos, working_days, open_time, close_time, pricing_notes, created_at, updated_at")
      .eq("status", "active")
      .limit(limit);
    if (categorySlug) {
      const { data: cats } = await client
        .from("service_categories")
        .select("id")
        .eq("slug", categorySlug)
        .limit(1);
      const catId = cats?.[0]?.id;
      if (!catId) return ok([]);
      query = query.eq("category_id", catId);
    }
    if (city) query = query.eq("address_city", city);
    const { data, error } = await query;
    if (error) return fail(toSafeMessage("Service providers", error));
    return ok((data ?? []) as unknown as ServiceProvider[]);
  } catch (error) {
    return fail(toSafeMessage("Service providers", error));
  }
}

export async function getServiceProviderBySlug(slug: string): Promise<RepositoryResult<ServiceProvider | null>> {
  if (!isBackendConfigured()) return unconfigured();
  try {
    const client = await createSupabaseServerClient();
    if (!client) return unconfigured();
    const { data, error } = await client
      .from("service_providers")
      .select("id, owner_id, category_id, business_name, slug, description, address_city, status, photos, working_days, open_time, close_time, pricing_notes, created_at, updated_at")
      .eq("slug", slug)
      .eq("status", "active")
      .limit(1)
      .maybeSingle();
    if (error) return fail(toSafeMessage("Service provider", error));
    return ok((data as unknown as ServiceProvider | null) ?? null);
  } catch (error) {
    return fail(toSafeMessage("Service provider", error));
  }
}

