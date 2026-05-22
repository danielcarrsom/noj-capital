import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin/auth";
import { MAX_MESSAGE_LENGTH, sanitizeMessageContent } from "@/lib/messages";
import { logAdminAudit } from "@/lib/admin-audit";

const schema = z
  .object({
    receiver_id: z.string().uuid(),
    content: z.string().min(1).max(MAX_MESSAGE_LENGTH)
  })
  .strict();

export async function POST(request: Request) {
  const gate = await requireAdminApi();
  if ("error" in gate) return gate.error;
  const raw = await request.json().catch(() => ({}));
  if ("sender_id" in raw && (raw as { sender_id?: unknown }).sender_id !== undefined) {
    return NextResponse.json({ error: "sender_id is set by the server session" }, { status: 400 });
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const content = sanitizeMessageContent(parsed.data.content);
  const senderId = gate.auth.user.id;
  const receiverId = parsed.data.receiver_id;

  const [a, b] = senderId < receiverId ? [senderId, receiverId] : [receiverId, senderId];

  let { data: thread } = await gate.auth.admin
    .from("message_threads")
    .select("id")
    .eq("is_group", false)
    .eq("participant_a", a)
    .eq("participant_b", b)
    .maybeSingle();

  if (!thread) {
    const { data: created, error: tErr } = await gate.auth.admin
      .from("message_threads")
      .insert({
        participant_a: a,
        participant_b: b,
        is_group: false,
        initiated_by: senderId,
        matched: true,
        approved_at: new Date().toISOString()
      })
      .select("id")
      .single();
    if (tErr) return NextResponse.json({ error: tErr.message }, { status: 500 });
    thread = created;
  }

  const { error } = await gate.auth.admin.from("messages").insert({
    thread_id: thread!.id,
    sender_id: senderId,
    receiver_id: receiverId,
    content
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await logAdminAudit({
    actorUserId: senderId,
    actorScopes: gate.auth.scopes,
    action: "admin_message_send",
    targetType: "message",
    targetUserId: receiverId,
    details: { thread_id: thread!.id, preview: content.slice(0, 80) }
  });

  return NextResponse.json({ ok: true, threadId: thread!.id });
}
