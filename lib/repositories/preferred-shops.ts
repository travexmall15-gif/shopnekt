/**
 * Preferred shops repository — buyer-only favorites (unique (buyer_id, shop_id)).
 * Honest contract: owner-scoped; never fabricates favorites.
 */
import { ok, unconfigured, fail, isBackendConfigured, toSafeMessage, type RepositoryResult } from "./types";
import type { PreferredShop } from "@/types/database";
import { createSupabaseServerClient, getCurrentUser } from "@/lib/supabase/server";

export async function listPreferredShopsForUser(): Promise<RepositoryResult<PreferredShop[]>> {
  if (!isBackendConfigured()) return unconfigured();
  try {
    const user = await getCurrentUser();
    if (!user) return ok([]);
    const client = await createSupabaseServerClient();
    if (!client) return unconfigured();
    const { data, error } = await client
      .from("preferred_shops")
      .select("id, buyer_id, shop_id, created_at")
      .eq("buyer_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) return fail(toSafeMessage("Preferred shops", error));
    return ok((data ?? []) as unknown as PreferredShop[]);
  } catch (error) {
    return fail(toSafeMessage("Preferred shops", error));
  }
}
