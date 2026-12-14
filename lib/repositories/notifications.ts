/**
 * Notifications repository — in-app notifications for the current user.
 * Honest contract: owner-only; never fabricates alerts.
 */
import { ok, unconfigured, fail, isBackendConfigured, toSafeMessage, type RepositoryResult } from "./types";
import type { Notification } from "@/types/database";
import { createSupabaseServerClient, getCurrentUser } from "@/lib/supabase/server";

export async function listNotificationsForUser(): Promise<RepositoryResult<Notification[]>> {
  if (!isBackendConfigured()) return unconfigured();
  try {
    const user = await getCurrentUser();
    if (!user) return ok([]);
    const client = await createSupabaseServerClient();
    if (!client) return unconfigured();
    const { data, error } = await client
      .from("notifications")
      .select("id, user_id, type, payload, read, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) return fail(toSafeMessage("Notifications", error));
    return ok((data ?? []) as unknown as Notification[]);
  } catch (error) {
    return fail(toSafeMessage("Notifications", error));
  }
}

export async function countUnreadForUser(): Promise<RepositoryResult<number>> {
  const result = await listNotificationsForUser();
  if (result.status !== "ok") return result;
  return ok(result.data.filter((n) => !n.read).length);
}
