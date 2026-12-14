/**
 * Orders repository — external buyer-to-seller payments (V1).
 * Order status and payment-confirmation status are SEPARATE (PRD §6 N).
 * Honest contract: reads only the user's own orders; never fabricates.
 */
import { ok, unconfigured, fail, isBackendConfigured, toSafeMessage, type RepositoryResult } from "./types";
import type { Order } from "@/types/database";
import { createSupabaseServerClient, getCurrentUser } from "@/lib/supabase/server";

export async function listOrdersForUser(): Promise<RepositoryResult<Order[]>> {
  if (!isBackendConfigured()) return unconfigured();
  try {
    const user = await getCurrentUser();
    if (!user) return ok([]);
    const client = await createSupabaseServerClient();
    if (!client) return unconfigured();
    const { data, error } = await client
      .from("orders")
      .select("id, buyer_id, shop_id, status, payment_confirmation_status, payment_reference, payment_submitted_at, total_amount, currency, created_at, updated_at, delivered_at")
      .eq("buyer_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) return fail(toSafeMessage("Orders", error));
    return ok((data ?? []) as unknown as Order[]);
  } catch (error) {
    return fail(toSafeMessage("Orders", error));
  }
}

export async function getOrderById(id: string): Promise<RepositoryResult<Order | null>> {
  if (!isBackendConfigured()) return unconfigured();
  try {
    const user = await getCurrentUser();
    if (!user) return ok(null);
    const client = await createSupabaseServerClient();
    if (!client) return unconfigured();
    const { data, error } = await client
      .from("orders")
      .select("id, buyer_id, shop_id, status, payment_confirmation_status, payment_reference, payment_submitted_at, total_amount, currency, created_at, updated_at, delivered_at")
      .eq("id", id)
      .eq("buyer_id", user.id)
      .maybeSingle();
    if (error) return fail(toSafeMessage("Order", error));
    return ok((data as unknown as Order | null) ?? null);
  } catch (error) {
    return fail(toSafeMessage("Order", error));
  }
}
