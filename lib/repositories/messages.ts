/**
 * Messaging repository — conversations for the current user (RLS-scoped).
 * Honest contract: reads only what the user may see; never fabricates.
 */
import { ok, unconfigured, fail, isBackendConfigured, toSafeMessage, type RepositoryResult } from "./types";
import type { Conversation, Message } from "@/types/database";
import { createSupabaseServerClient, getCurrentUser } from "@/lib/supabase/server";

export async function listConversationsForUser(): Promise<RepositoryResult<Conversation[]>> {
  if (!isBackendConfigured()) return unconfigured();
  try {
    const user = await getCurrentUser();
    if (!user) return ok([]);
    const client = await createSupabaseServerClient();
    if (!client) return unconfigured();
    const { data, error } = await client
      .from("conversations")
      .select("id, participant_a, participant_b, created_at")
      .or(`participant_a.eq.${user.id},participant_b.eq.${user.id}`)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) return fail(toSafeMessage("Conversations", error));
    return ok((data ?? []) as unknown as Conversation[]);
  } catch (error) {
    return fail(toSafeMessage("Conversations", error));
  }
}

export async function listMessagesForConversation(conversationId: string): Promise<RepositoryResult<Message[]>> {
  if (!isBackendConfigured()) return unconfigured();
  try {
    const client = await createSupabaseServerClient();
    if (!client) return unconfigured();
    const { data, error } = await client
      .from("messages")
      .select("id, conversation_id, sender_id, body, media, created_at")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true })
      .limit(200);
    if (error) return fail(toSafeMessage("Messages", error));
    return ok((data ?? []) as unknown as Message[]);
  } catch (error) {
    return fail(toSafeMessage("Messages", error));
  }
}
