/**
 * Product marketplace repository — honest contract over `products` (restricted view).
 *
 * Public listings are filtered to ACTIVE shops × active products (see
 * Database Design §5 / Restricted Views §16) and rendered via allow-listed
 * fields only. Never exposes raw geolocation or private data.
 */
import { ok, unconfigured, fail, isBackendConfigured, toSafeMessage, type RepositoryResult } from "./types";
import type { Product, MarketSlug } from "@/types/database";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface ProductSearchOptions {
  market?: MarketSlug;
  categorySlug?: string;
  cursor?: string | null;
  limit?: number;
}

export async function listProducts(opts: ProductSearchOptions = {}): Promise<RepositoryResult<Product[]>> {
  if (!isBackendConfigured()) return unconfigured();
  const { market, categorySlug, limit = 24 } = opts;
  try {
    const client = await createSupabaseServerClient();
    if (!client) return unconfigured();
    let query = client
      .from("products")
      .select("id, shop_id, category_id, market, name, description, price_tzs, currency, stock, status, images, created_at, updated_at")
      .eq("status", "active")
      .limit(limit);
    if (market) query = query.eq("market", market);
    if (categorySlug) {
      const { data: cats } = await client
        .from("product_categories")
        .select("id")
        .eq("slug", categorySlug)
        .limit(1);
      const catId = cats?.[0]?.id;
      if (!catId) return ok([]);
      query = query.eq("category_id", catId);
    }
    const { data, error } = await query;
    if (error) return fail(toSafeMessage("Products", error));
    const products = (data ?? []) as unknown as Product[];
    return ok(products);
  } catch (error) {
    return fail(toSafeMessage("Products", error));
  }
}
