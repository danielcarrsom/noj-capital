import { NextResponse } from "next/server";
import { userCanAccessThread, userIsDirectParticipant } from "@/lib/messages-access";
import { isGroupThread, peerFromThread, type MessageThreadRow } from "@/lib/messages";
import {
  formatThreadListTitle,
  loadPeerProfiles,
  snippetDisplayName,
  threadParticipantLabels
} from "@/lib/messages-profiles";
import { requireUser } from "@/lib/founder";
import { createAdminClient } from "@/lib/supabase/admin";

function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  return sameDay
    ? d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export async function GET(request: Request) {
  const auth = await requireUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const admin = createAdminClient();
  const { data: viewerProfile } = await admin
    .from("profiles")
    .select("role")
    .eq("id", auth.user.id)
    .maybeSingle();
  const viewerIsAdmin = viewerProfile?.role === "admin";

  const url = new URL(request.url);
  const threadId = url.searchParams.get("threadId");
  const filter = url.searchParams.get("filter") ?? "all";

  if (threadId) {
    const { data: thread, error: tErr } = await auth.supabase
      .from("message_threads")
      .select("*")
      .eq("id", threadId)
      .maybeSingle();
    if (tErr) return NextResponse.json({ error: tErr.message }, { status: 500 });
    if (!thread) return NextResponse.json({ error: "Thread not found" }, { status: 404 });

    const canAccess = await userCanAccessThread(
      auth.supabase,
      thread as MessageThreadRow,
      auth.user.id
    );
    if (!canAccess) return NextResponse.json({ error: "Thread not found" }, { status: 404 });

    const { data: messages, error: mErr } = await auth.supabase
      .from("messages")
      .select("*")
      .eq("thread_id", threadId)
      .order("created_at", { ascending: true })
      .limit(300);
    if (mErr) return NextResponse.json({ error: mErr.message }, { status: 500 });

    if (isGroupThread(thread)) {
      const { data: memberRows } = await auth.supabase
        .from("message_thread_members")
        .select("user_id,last_read_at")
        .eq("thread_id", threadId);

      const memberIds = (memberRows ?? []).map((m) => m.user_id as string);
      const profileMap = await loadPeerProfiles(admin, memberIds);
      const members = memberIds.map((id) => profileMap.get(id) ?? { user_id: id, full_name: null, role: "user" });

      await auth.supabase
        .from("message_thread_members")
        .update({ last_read_at: new Date().toISOString() })
        .eq("thread_id", threadId)
        .eq("user_id", auth.user.id);

      const senderIds = [...new Set((messages ?? []).map((m) => m.sender_id as string))];
      const senderMap = await loadPeerProfiles(admin, senderIds);

      return NextResponse.json({
        thread,
        peer: null,
        members,
        memberCount: members.length,
        senders: Object.fromEntries(senderMap),
        messages: (messages ?? []).map((m) => ({
          ...m,
          sender: senderMap.get(m.sender_id as string) ?? null
        }))
      });
    }

    const peerId = peerFromThread(thread as MessageThreadRow, auth.user.id);
    await auth.supabase
      .from("messages")
      .update({ read_at: new Date().toISOString() })
      .eq("thread_id", threadId)
      .eq("receiver_id", auth.user.id)
      .is("read_at", null);

    const senderIds = [...new Set((messages ?? []).map((m) => m.sender_id as string))];
    const participantIds = [thread.participant_a, thread.participant_b].filter(
      (id): id is string => Boolean(id)
    );
    const [profileMap, senderMap] = await Promise.all([
      loadPeerProfiles(admin, participantIds),
      loadPeerProfiles(admin, senderIds)
    ]);
    const participantFields = threadParticipantLabels(
      thread as { participant_a: string | null; participant_b: string | null },
      profileMap
    );
    const peer = profileMap.get(peerId) ?? null;
    const peerName =
      snippetDisplayName(peer) ||
      (peerId === thread.participant_a
        ? participantFields.participant_a_name
        : participantFields.participant_b_name) ||
      null;
    return NextResponse.json({
      thread: { ...thread, ...participantFields },
      peer: peer ? { ...peer, full_name: peer.full_name ?? peerName } : null,
      displayName:
        formatThreadListTitle(peer ? { ...peer, full_name: peer.full_name ?? peerName } : null, {
          showRoleSuffix: viewerIsAdmin
        }) ?? peerName,
      members: [],
      senders: Object.fromEntries(senderMap),
      messages: (messages ?? []).map((m) => ({
        ...m,
        sender: senderMap.get(m.sender_id as string) ?? null
      }))
    });
  }

  const [{ data: directThreads }, { data: memberships }] = await Promise.all([
    auth.supabase
      .from("message_threads")
      .select("*")
      .eq("is_group", false)
      .or(`participant_a.eq.${auth.user.id},participant_b.eq.${auth.user.id}`)
      .order("created_at", { ascending: false }),
    auth.supabase
      .from("message_thread_members")
      .select("thread_id,last_read_at,message_threads(*)")
      .eq("user_id", auth.user.id)
  ]);

  type GroupThreadRow = Record<string, unknown> & { _lastReadAt: string | null };
  const groupThreads: GroupThreadRow[] = (memberships ?? [])
    .map((m) => {
      const raw = m.message_threads;
      const t = (Array.isArray(raw) ? raw[0] : raw) as Record<string, unknown> | null;
      if (!t || !t.is_group) return null;
      return { ...t, _lastReadAt: m.last_read_at as string | null };
    })
    .filter((row): row is GroupThreadRow => row !== null);

  const safeDirectThreads = (directThreads ?? []).filter((t) =>
    userIsDirectParticipant(t as MessageThreadRow, auth.user.id)
  );
  const allThreads = [...safeDirectThreads, ...groupThreads];

  const filteredThreads =
    filter === "matched"
      ? allThreads.filter((t) => isGroupThread(t) || t.matched || t.approved_at)
      : allThreads;

  const threadIds = filteredThreads.map((t) => t.id as string);
  const { data: recentMessages } = threadIds.length
    ? await auth.supabase
        .from("messages")
        .select("*")
        .in("thread_id", threadIds)
        .order("created_at", { ascending: false })
        .limit(800)
    : { data: [] };

  type MsgRow = {
    thread_id: string;
    sender_id: string;
    receiver_id: string | null;
    read_at: string | null;
    content: string;
    created_at: string;
  };

  const lastByThread = new Map<string, MsgRow>();
  const unreadByThread = new Map<string, number>();
  const lastReadByGroup = new Map(
    groupThreads.map((g) => [g.id as string, g._lastReadAt ? new Date(g._lastReadAt) : null])
  );

  for (const msg of (recentMessages ?? []) as MsgRow[]) {
    const tid = msg.thread_id;
    if (!lastByThread.has(tid)) lastByThread.set(tid, msg);

    const thread = filteredThreads.find((t) => t.id === tid);
    if (!thread) continue;

    if (isGroupThread(thread)) {
      if (msg.sender_id === auth.user.id) continue;
      const lastRead = lastReadByGroup.get(tid);
      if (!lastRead || new Date(msg.created_at) > lastRead) {
        unreadByThread.set(tid, (unreadByThread.get(tid) ?? 0) + 1);
      }
    } else if (msg.receiver_id === auth.user.id && !msg.read_at) {
      unreadByThread.set(tid, (unreadByThread.get(tid) ?? 0) + 1);
    }
  }

  const directThreadsOnly = filteredThreads.filter((t) => !isGroupThread(t));
  const allParticipantIds = [
    ...new Set(
      directThreadsOnly.flatMap((t) =>
        [t.participant_a, t.participant_b].filter((id): id is string => Boolean(id))
      )
    )
  ];
  const profileMap = await loadPeerProfiles(admin, allParticipantIds);

  const groupIds = filteredThreads.filter((t) => isGroupThread(t)).map((t) => t.id as string);
  const memberCountByThread = new Map<string, number>();
  if (groupIds.length) {
    const { data: counts } = await admin
      .from("message_thread_members")
      .select("thread_id")
      .in("thread_id", groupIds);
    for (const row of counts ?? []) {
      const tid = row.thread_id as string;
      memberCountByThread.set(tid, (memberCountByThread.get(tid) ?? 0) + 1);
    }
  }

  const conversations = filteredThreads.map((t) => {
    const last = lastByThread.get(t.id as string);
    const isGroup = isGroupThread(t);

    if (isGroup) {
      return {
        threadId: t.id,
        isGroup: true,
        peerId: null,
        groupName: t.group_name,
        groupAvatarUrl: t.group_avatar_url,
        memberCount: memberCountByThread.get(t.id as string) ?? 0,
        matched: true,
        pending: false,
        declined: false,
        initiatedBy: t.initiated_by,
        approvedAt: t.approved_at,
        lastMessage: last ? String(last.content).slice(0, 120) : "",
        lastAt: last?.created_at ?? t.created_at,
        lastAtLabel: formatTimestamp(String(last?.created_at ?? t.created_at)),
        unread: unreadByThread.get(t.id as string) ?? 0,
        peer: null
      };
    }

    const threadRow = t as {
      participant_a: string | null;
      participant_b: string | null;
    };
    const peerId = peerFromThread(threadRow, auth.user.id);
    const participantFields = threadParticipantLabels(threadRow, profileMap);
    const peer = profileMap.get(peerId) ?? null;
    const peerName =
      snippetDisplayName(peer) ||
      (peerId === threadRow.participant_a
        ? participantFields.participant_a_name
        : participantFields.participant_b_name) ||
      null;
    const peerPayload = peer
      ? { ...peer, full_name: peer.full_name ?? peerName }
      : peerName
        ? {
            user_id: peerId,
            full_name: peerName,
            role:
              (peerId === threadRow.participant_a
                ? participantFields.participant_a_role
                : participantFields.participant_b_role) ?? "user",
            company_name: null,
            avatar_url: null
          }
        : null;
    return {
      threadId: t.id,
      isGroup: false,
      peerId,
      groupName: null,
      groupAvatarUrl: null,
      memberCount: 0,
      matched: Boolean(t.matched || t.approved_at),
      pending: !t.matched && !t.approved_at && !t.declined,
      declined: Boolean(t.declined),
      initiatedBy: t.initiated_by,
      approvedAt: t.approved_at,
      lastMessage: last ? String(last.content).slice(0, 120) : "",
      lastAt: last?.created_at ?? t.created_at,
      lastAtLabel: formatTimestamp(String(last?.created_at ?? t.created_at)),
      unread: unreadByThread.get(t.id as string) ?? 0,
      peer: peerPayload,
      displayName:
        formatThreadListTitle(peerPayload, { showRoleSuffix: viewerIsAdmin }) ?? peerName,
      ...participantFields
    };
  });

  conversations.sort(
    (a, b) => new Date(String(b.lastAt)).getTime() - new Date(String(a.lastAt)).getTime()
  );

  return NextResponse.json({ data: conversations });
}
