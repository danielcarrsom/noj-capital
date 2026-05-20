import type { SupabaseClient } from "@supabase/supabase-js";

export const MAX_MESSAGE_LENGTH = 2000;
export const MAX_COLD_MESSAGES_PER_DAY = 10;

export function orderedParticipants(a: string, b: string): [string, string] {
  return a < b ? [a, b] : [b, a];
}

export type MessageThreadRow = {
  id: string;
  participant_a: string | null;
  participant_b: string | null;
  is_group?: boolean;
  group_name?: string | null;
  group_avatar_url?: string | null;
  created_by?: string | null;
  matched: boolean;
  initiated_by: string;
  approved_at: string | null;
  declined: boolean;
  created_at: string;
};

export function isGroupThread(thread: { is_group?: boolean }): boolean {
  return Boolean(thread.is_group);
}

export function peerFromThread(
  thread: { participant_a: string | null; participant_b: string | null },
  userId: string
): string {
  if (!thread.participant_a || !thread.participant_b) return "";
  return thread.participant_a === userId ? thread.participant_b : thread.participant_a;
}

export function groupInitials(name: string | null | undefined): string {
  const src = (name?.trim() || "Group").split(/\s+/);
  return src
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

/** Investor → founder threads start approved; no cold outbound limits. */
export function investorAutoApprovesThread(senderRole: string, receiverRole: string): boolean {
  return senderRole === "investor" && receiverRole === "founder";
}

/** Strip HTML tags and trim whitespace. */
export function sanitizeMessageContent(raw: string): string {
  return raw
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export async function hasMarketplaceMatch(
  supabase: SupabaseClient,
  userA: string,
  userB: string
): Promise<boolean> {
  const { data } = await supabase
    .from("marketplace_matches")
    .select("id,status")
    .or(
      `and(founder_id.eq.${userA},investor_id.eq.${userB}),and(founder_id.eq.${userB},investor_id.eq.${userA})`
    )
    .in("status", ["interested", "contacted", "viewed", "sent"])
    .limit(1);
  return (data?.length ?? 0) > 0;
}

export async function resolveThreadMatched(
  supabase: SupabaseClient,
  senderId: string,
  receiverId: string
): Promise<boolean> {
  const [{ data: sender }, { data: receiver }] = await Promise.all([
    supabase.from("profiles").select("role").eq("id", senderId).single(),
    supabase.from("profiles").select("role").eq("id", receiverId).single()
  ]);
  if (sender?.role === "founder" && receiver?.role === "founder") return true;
  if (sender?.role === "investor" && receiver?.role === "investor") return true;
  return hasMarketplaceMatch(supabase, senderId, receiverId);
}

export function isColdOutboundBlocked(thread: {
  matched: boolean;
  approved_at: string | null;
  declined: boolean;
  initiated_by: string;
}): boolean {
  if (thread.declined) return true;
  if (thread.matched || thread.approved_at) return false;
  return true;
}

export function founderColdOutbound(
  thread: {
    matched: boolean;
    approved_at: string | null;
    declined: boolean;
    initiated_by: string;
  },
  senderId: string,
  senderRole: string,
  receiverRole: string
): boolean {
  return (
    senderRole === "founder" &&
    receiverRole === "investor" &&
    thread.initiated_by === senderId &&
    isColdOutboundBlocked(thread)
  );
}
