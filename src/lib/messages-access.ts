import type { SupabaseClient } from "@supabase/supabase-js";
import { isGroupThread, type MessageThreadRow } from "@/lib/messages";

/** True when `userId` may access this thread (direct participant or group member). */
export function userIsDirectParticipant(
  thread: Pick<MessageThreadRow, "participant_a" | "participant_b" | "is_group">,
  userId: string
): boolean {
  if (isGroupThread(thread)) return false;
  return thread.participant_a === userId || thread.participant_b === userId;
}

export async function userIsGroupMember(
  supabase: SupabaseClient,
  threadId: string,
  userId: string
): Promise<boolean> {
  const { data } = await supabase
    .from("message_thread_members")
    .select("user_id")
    .eq("thread_id", threadId)
    .eq("user_id", userId)
    .maybeSingle();
  return Boolean(data);
}

export async function userCanAccessThread(
  supabase: SupabaseClient,
  thread: MessageThreadRow,
  userId: string
): Promise<boolean> {
  if (isGroupThread(thread)) return userIsGroupMember(supabase, thread.id, userId);
  return userIsDirectParticipant(thread, userId);
}

/** Filter thread rows to those the user participates in (for service-role queries). */
export function filterThreadsForUser<T extends { id: string; is_group?: boolean; participant_a: string | null; participant_b: string | null }>(
  threads: T[],
  userId: string,
  groupThreadIds: Set<string>
): T[] {
  return threads.filter((t) => {
    if (isGroupThread(t)) return groupThreadIds.has(t.id);
    return userIsDirectParticipant(t, userId);
  });
}
