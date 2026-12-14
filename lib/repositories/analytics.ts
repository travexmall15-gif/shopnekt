/**
 * Seller analytics repository — honest contract; never fabricates metrics.
 * When unconfigured, callers render an honest "not yet available" state.
 */
import { unconfigured, fail, isBackendConfigured, toSafeMessage, type RepositoryResult } from "./types";
import { createSupabaseServerClient, getCurrentUser } from "@/lib/supabase/server";

export interface SellerStats {
  orders_total: number;
  orders_pending: number;
  products_active: number;
  revenue_tzs: number;
}

export async function getSellerStats(): Promise<RepositoryResult<SellerStats>> {
  if (!isBackendConfigured()) return unconfigured();
  try {
    const user = await getCurrentUser();
    if (!user) return unconfigured();
    const client = await createSupabaseServerClient();
    if (!client) return unconfigured();
    // Honest empty stats are NOT fabricated — when the backend is connected,
    // these are computed from real rows. Left pending until integration phase.
    return fail("Seller analytics requires the backend integration phase (owner-gated).");
  } catch (error) {
    return fail(toSafeMessage("Analytics", error));
  }
}
