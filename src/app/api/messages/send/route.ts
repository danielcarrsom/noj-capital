import { NextResponse } from "next/server";
import { z } from "zod";
import {
  MAX_COLD_MESSAGES_PER_DAY,
  MAX_MESSAGE_LENGTH,
  founderColdOutbound,
  investorAutoApprovesThread,
  isGroupThread,
  orderedParticipants,
  resolveThreadMatched,
  sanitizeMessageContent
} from "@/lib/messages";
import { requireUser } from "@/lib/founder";
import { createAdminClient } from "@/lib/supabase/admin";

const directSchema = z
  .object({
    receiver_id: z.string().uuid(),
    content: z.string().min(1).max(MAX_MESSAGE_LENGTH)
  })
  .strict();

const groupSchema = z
  .object({
    thread_id: z.string().uuid(),
    content: z.string().min(1).max(MAX_MESSAGE_LENGTH)
  })
  .strict();

export async function POST(request: Request) {
  const auth = await requireUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  if ("sender_id" in body && (body as { sender_id?: unknown }).sender_id !== undefined) {
    return NextResponse.json({ error: "sender_id is set by the server session" }, { status: 400 });
  }
  const senderId = auth.user.id;
  const receiverIdEarly = (body as { receiver_id?: string }).receiver_id;
  if (receiverIdEarly && receiverIdEarly === senderId) {
    return NextResponse.json({ error: "Cannot message yourself" }, { status: 400 });
  }

  const groupParsed = groupSchema.safeParse(body);
  const content = sanitizeMessageContent(
    String(groupParsed.success ? groupParsed.data.content : (body as { content?: string }).content ?? "")
  );
  if (!content) return NextResponse.json({ error: "Message cannot be empty" }, { status: 400 });

  const { data: senderProfile } = await auth.supabase
    .from("profiles")
    .select("role")
    .eq("id", senderId)
    .single();
  const senderRole = String(senderProfile?.role ?? "");

  if (groupParsed.success) {
    const { data: thread } = await auth.supabase
      .from("message_threads")
      .select("*")
      .eq("id", groupParsed.data.thread_id)
      .maybeSingle();

    if (!thread || !isGroupThread(thread)) {
      return NextResponse.json({ error: "Group thread not found" }, { status: 404 });
    }

    const { data: membership } = await auth.supabase
      .from("message_thread_members")
      .select("user_id")
      .eq("thread_id", thread.id)
      .eq("user_id", senderId)
      .maybeSingle();

    if (!membership) {
      return NextResponse.json({ error: "Not a member of this group" }, { status: 403 });
    }

    const { data: message, error: msgErr } = await auth.supabase
      .from("messages")
      .insert({
        sender_id: senderId,
        receiver_id: null,
        content,
        thread_id: thread.id
      })
      .select("id,thread_id,created_at")
      .single();

    if (msgErr) return NextResponse.json({ error: msgErr.message }, { status: 500 });
    return NextResponse.json({ ok: true, threadId: thread.id, messageId: message.id });
  }

  const directParsed = directSchema.safeParse(body);
  if (!directParsed.success) return NextResponse.json({ error: "Invalid body" }, { status: 400 });

  const receiverId = directParsed.data.receiver_id;

  const admin = createAdminClient();
  const { data: receiverProfile } = await admin
    .from("profiles")
    .select("id,role")
    .eq("id", receiverId)
    .maybeSingle();
  if (!receiverProfile) return NextResponse.json({ error: "Receiver not found" }, { status: 404 });

  const receiverRole = String(receiverProfile.role ?? "");
  const [participantA, participantB] = orderedParticipants(senderId, receiverId);

  let { data: thread } = await auth.supabase
    .from("message_threads")
    .select("*")
    .eq("is_group", false)
    .eq("participant_a", participantA)
    .eq("participant_b", participantB)
    .maybeSingle();

  if (thread?.declined) {
    return NextResponse.json({ error: "Connection declined" }, { status: 403 });
  }

  if (!thread) {
    const autoApprove = investorAutoApprovesThread(senderRole, receiverRole);
    const matched = autoApprove || (await resolveThreadMatched(auth.supabase, senderId, receiverId));
    const { data: created, error: threadErr } = await auth.supabase
      .from("message_threads")
      .upsert(
        {
          participant_a: participantA,
          participant_b: participantB,
          matched,
          initiated_by: senderId,
          approved_at: autoApprove ? new Date().toISOString() : null
        },
        { onConflict: "participant_a,participant_b", ignoreDuplicates: true }
      )
      .select()
      .maybeSingle();

    if (created) {
      thread = created;
    } else {
      const { data: existing, error: selectErr } = await auth.supabase
        .from("message_threads")
        .select("*")
        .eq("is_group", false)
        .eq("participant_a", participantA)
        .eq("participant_b", participantB)
        .maybeSingle();

      if (selectErr || !existing) {
        return NextResponse.json(
          { error: threadErr?.message ?? selectErr?.message ?? "Failed to create thread" },
          { status: 500 }
        );
      }
      thread = existing;
    }
  }

  if (
    senderRole !== "admin" &&
    founderColdOutbound(thread, senderId, senderRole, receiverRole) &&
    !thread.matched &&
    !thread.approved_at
  ) {
    const { count } = await auth.supabase
      .from("messages")
      .select("id", { count: "exact", head: true })
      .eq("thread_id", thread.id)
      .eq("sender_id", senderId);
    if ((count ?? 0) >= 1) {
      return NextResponse.json(
        { error: "Cold message already sent — waiting for approval" },
        { status: 403 }
      );
    }

    const startOfDay = new Date();
    startOfDay.setUTCHours(0, 0, 0, 0);
    const { count: coldToday } = await auth.supabase
      .from("message_threads")
      .select("id", { count: "exact", head: true })
      .eq("initiated_by", senderId)
      .eq("is_group", false)
      .eq("matched", false)
      .is("approved_at", null)
      .gte("created_at", startOfDay.toISOString());
    if ((coldToday ?? 0) >= MAX_COLD_MESSAGES_PER_DAY) {
      return NextResponse.json({ error: "Daily cold message limit reached (10/day)" }, { status: 429 });
    }
  } else if (
    senderRole !== "admin" &&
    !thread.matched &&
    !thread.approved_at &&
    thread.initiated_by !== senderId &&
    senderRole === "founder" &&
    receiverRole === "investor"
  ) {
    return NextResponse.json({ error: "Thread pending approval" }, { status: 403 });
  }

  const { data: message, error: msgErr } = await auth.supabase
    .from("messages")
    .insert({
      sender_id: senderId,
      receiver_id: receiverId,
      content,
      thread_id: thread.id
    })
    .select("id,thread_id,created_at")
    .single();

  if (msgErr) return NextResponse.json({ error: msgErr.message }, { status: 500 });

  return NextResponse.json({
    ok: true,
    threadId: thread.id,
    messageId: message.id
  });
}
