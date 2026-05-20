import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUserRole } from "@/lib/founder";

const bodySchema = z.object({
  thread_id: z.string().uuid()
});

export async function POST(request: Request) {
  const auth = await requireUserRole("investor");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = bodySchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid body" }, { status: 400 });

  const { data: thread, error: fetchErr } = await auth.supabase
    .from("message_threads")
    .select("*")
    .eq("id", parsed.data.thread_id)
    .maybeSingle();

  if (fetchErr) return NextResponse.json({ error: fetchErr.message }, { status: 500 });
  if (!thread) return NextResponse.json({ error: "Thread not found" }, { status: 404 });

  const isParticipant =
    thread.participant_a === auth.user.id || thread.participant_b === auth.user.id;
  if (!isParticipant) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (thread.initiated_by === auth.user.id) {
    return NextResponse.json({ error: "Cannot approve your own request" }, { status: 400 });
  }
  if (thread.declined) return NextResponse.json({ error: "Thread already declined" }, { status: 400 });

  const { error } = await auth.supabase
    .from("message_threads")
    .update({ approved_at: new Date().toISOString(), matched: true, declined: false })
    .eq("id", thread.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
