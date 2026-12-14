/**
 * Vybe repository — public posts (no comments, no follows in V1).
 * Honest contract: only public posts; never fabricates interactions.
 */
import { ok, unconfigured, fail, isBackendConfigured, toSafeMessage, type RepositoryResult } from "./types";
import type { VybePost } from "@/types/database";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function listVybePosts(limit = 20): Promise<RepositoryResult<VybePost[]>> {
  if (!isBackendConfigured()) return unconfigured();
  try {
    const client = await createSupabaseServerClient();
    if (!client) return unconfigured();
    const { data, error } = await client
      .from("vybe_posts")
      .select("id, author_id, body, media, linked_type, linked_id, created_at, deleted_at")
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) return fail(toSafeMessage("Vybe posts", error));
    return ok((data ?? []) as unknown as VybePost[]);
  } catch (error) {
    return fail(toSafeMessage("Vybe posts", error));
  }
}
