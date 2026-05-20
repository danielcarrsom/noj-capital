import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/founder";
import { createAdminClient } from "@/lib/supabase/admin";

const bodySchema = z.object({
  group_name: z.string().min(1).max(120),
  member_ids: z.array(z.string().uuid()).min(2)
});

export async function POST(request: Request) {
  const auth = await requireUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = bodySchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: "Need a group name and at least 2 other members" }, { status: 400 });
  }

  const creatorId = auth.user.id;
  const memberIds = [...new Set(parsed.data.member_ids.filter((id) => id !== creatorId))];
  if (memberIds.length < 2) {
    return NextResponse.json({ error: "Select at least 2 members besides yourself" }, { status: 400 });
  }

  const admin = createAdminClient();
  const allIds = [creatorId, ...memberIds];
  const { data: profiles } = await admin.from("profiles").select("id").in("id", allIds);
  if ((profiles ?? []).length !== allIds.length) {
    return NextResponse.json({ error: "One or more members not found" }, { status: 404 });
  }

  const { data: thread, error: threadErr } = await auth.supabase
    .from("message_threads")
    .insert({
      is_group: true,
      group_name: parsed.data.group_name.trim(),
      created_by: creatorId,
      matched: true,
      initiated_by: creatorId,
      approved_at: new Date().toISOString()
    })
    .select("id")
    .single();

  if (threadErr || !thread) {
    return NextResponse.json({ error: threadErr?.message ?? "Could not create group" }, { status: 500 });
  }

  const rows = allIds.map((userId) => ({
    thread_id: thread.id,
    user_id: userId,
    last_read_at: userId === creatorId ? new Date().toISOString() : null
  }));

  const { error: membersErr } = await auth.supabase.from("message_thread_members").insert(rows);
  if (membersErr) {
    await admin.from("message_threads").delete().eq("id", thread.id);
    return NextResponse.json({ error: membersErr.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, threadId: thread.id });
}
