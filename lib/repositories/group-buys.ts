/**
 * Group Buy repository — open group buys with derived (not hand-maintained) people counts.
 * current_people is derived as COUNT(DISTINCT buyers) — never a stored counter.
 */
import { ok, unconfigured, fail, isBackendConfigured, toSafeMessage, type RepositoryResult } from "./types";
import type { GroupBuy } from "@/types/database";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface GroupBuyWithCount extends GroupBuy {
  current_people: number; // derived — never hand-maintained
}

export async function listOpenGroupBuys(): Promise<RepositoryResult<GroupBuyWithCount[]>> {
  if (!isBackendConfigured()) return unconfigured();
  try {
    const client = await createSupabaseServerClient();
    if (!client) return unconfigured();
    const { data, error } = await client
      .from("group_buys")
      .select("id, product_id, seller_id, group_price, target_people, payment_instructions, status, created_at")
      .eq("status", "open")
      .order("created_at", { ascending: false })
      .limit(24);
    if (error) return fail(toSafeMessage("Group buys", error));
    const rows = (data ?? []) as unknown as GroupBuy[];
    const withCounts: GroupBuyWithCount[] = await Promise.all(
      rows.map(async (row) => {
        const { data: participants } = await client
          .from("group_buy_participants")
          .select("buyer_id")
          .eq("group_buy_id", row.id);
        const people = new Set((participants ?? []).map((p) => p.buyer_id)).size;
        return { ...row, current_people: people };
      }),
    );
    return ok(withCounts);
  } catch (error) {
    return fail(toSafeMessage("Group buys", error));
  }
}

export async function getGroupBuyById(id: string): Promise<RepositoryResult<GroupBuyWithCount | null>> {
  if (!isBackendConfigured()) return unconfigured();
  try {
    const client = await createSupabaseServerClient();
    if (!client) return unconfigured();
    const { data, error } = await client
      .from("group_buys")
      .select("id, product_id, seller_id, group_price, target_people, payment_instructions, status, created_at")
      .eq("id", id)
      .maybeSingle();
    if (error) return fail(toSafeMessage("Group buy", error));
    if (!data) return ok(null);
    const row = data as unknown as GroupBuy;
    const { data: participants } = await client
      .from("group_buy_participants")
      .select("buyer_id, paid, verified")
      .eq("group_buy_id", row.id);
    const people = new Set((participants ?? []).map((p) => p.buyer_id)).size;
    return ok({ ...row, current_people: people });
  } catch (error) {
    return fail(toSafeMessage("Group buy", error));
  }
}
