import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUserRole } from "@/lib/founder";
import { createAdminClient } from "@/lib/supabase/admin";

const postSchema = z.object({
  receiver_id: z.string().uuid(),
  package_id: z.string().uuid().optional(),
  content: z.string().min(1).max(8000)
});

export async function GET(request: Request) {
  const auth = await requireUserRole("investor");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(request.url);
  const peerId = url.searchParams.get("peer");
  const admin = createAdminClient();

  if (peerId) {
    const { data, error } = await admin
      .from("investor_messages")
      .select("*")
      .or(
        `and(sender_id.eq.${auth.user.id},receiver_id.eq.${peerId}),and(sender_id.eq.${peerId},receiver_id.eq.${auth.user.id})`
      )
      .order("created_at", { ascending: true })
      .limit(200);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await admin
      .from("investor_messages")
      .update({ read_at: new Date().toISOString() })
      .eq("receiver_id", auth.user.id)
      .eq("sender_id", peerId)
      .is("read_at", null);

    return NextResponse.json({ data: data ?? [] });
  }

  const { data: rows, error } = await admin
    .from("investor_messages")
    .select("*")
    .or(`sender_id.eq.${auth.user.id},receiver_id.eq.${auth.user.id}`)
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const byPeer = new Map<
    string,
    { peerId: string; lastMessage: string; lastAt: string; unread: number; packageId: string | null }
  >();
  for (const row of rows ?? []) {
    const peer =
      row.sender_id === auth.user.id ? (row.receiver_id as string) : (row.sender_id as string);
    const existing = byPeer.get(peer);
    const unread =
      row.receiver_id === auth.user.id && !row.read_at ? (existing?.unread ?? 0) + 1 : (existing?.unread ?? 0);
    if (!existing) {
      byPeer.set(peer, {
        peerId: peer,
        lastMessage: String(row.content).slice(0, 120),
        lastAt: row.created_at as string,
        unread,
        packageId: (row.package_id as string) ?? null
      });
    }
  }

  const peerIds = [...byPeer.keys()];
  const { data: founders } = peerIds.length
    ? await admin
        .from("founder_profiles")
        .select("user_id,full_name,company_name,avatar_url")
        .in("user_id", peerIds)
    : { data: [] };

  const founderMap = Object.fromEntries((founders ?? []).map((f) => [f.user_id, f]));

  const conversations = [...byPeer.values()].map((c) => ({
    ...c,
    founder: founderMap[c.peerId] ?? null
  }));

  return NextResponse.json({ data: conversations });
}

export async function POST(request: Request) {
  const auth = await requireUserRole("investor");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = postSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid body" }, { status: 400 });

  const { data, error } = await auth.supabase
    .from("investor_messages")
    .insert({
      sender_id: auth.user.id,
      receiver_id: parsed.data.receiver_id,
      package_id: parsed.data.package_id ?? null,
      content: parsed.data.content
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}
