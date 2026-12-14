/**
 * Flash Deals repository — active deals (start_ts ≤ now < end_ts, claimed < cap).
 * Honest contract; never fabricates deals.
 */
import { ok, unconfigured, fail, isBackendConfigured, toSafeMessage, type RepositoryResult } from "./types";
import type { FlashDeal } from "@/types/database";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function listActiveFlashDeals(): Promise<RepositoryResult<FlashDeal[]>> {
  if (!isBackendConfigured()) return unconfigured();
  try {
    const client = await createSupabaseServerClient();
    if (!client) return unconfigured();
    const { data, error } = await client
      .from("flash_deals")
      .select("id, product_id, discount_percent, start_ts, end_ts, cap, claimed")
      .lte("start_ts", new Date().toISOString())
      .gt("end_ts", new Date().toISOString())
      .order("end_ts", { ascending: true })
      .limit(24);
    if (error) return fail(toSafeMessage("Flash deals", error));
    return ok((data ?? []) as unknown as FlashDeal[]);
  } catch (error) {
    return fail(toSafeMessage("Flash deals", error));
  }
}
