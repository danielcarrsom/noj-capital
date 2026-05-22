"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLanguage } from "@/lib/language-context";
import { MAX_MESSAGE_LENGTH, groupInitials } from "@/lib/messages";
import { formatThreadListTitle, snippetDisplayName } from "@/lib/messages-profiles";
import { createClient } from "@/lib/supabase/client";

type SearchUser = {
  user_id: string;
  full_name: string | null;
  company_name?: string | null;
  avatar_url?: string | null;
  role: string;
};

type Conversation = {
  threadId: string;
  isGroup: boolean;
  peerId: string | null;
  groupName?: string | null;
  groupAvatarUrl?: string | null;
  memberCount: number;
  matched: boolean;
  pending: boolean;
  declined: boolean;
  initiatedBy: string;
  lastMessage: string;
  lastAtLabel: string;
  unread: number;
  peer: SearchUser | null;
  participant_a_name?: string | null;
  participant_b_name?: string | null;
  participant_a_role?: string | null;
  participant_b_role?: string | null;
  displayName?: string | null;
};

type ThreadMessage = {
  id: string;
  sender_id: string;
  receiver_id: string | null;
  content: string;
  created_at: string;
  read_at: string | null;
  sender?: SearchUser | null;
};

type ThreadDetail = {
  id: string;
  is_group?: boolean;
  group_name?: string | null;
  matched: boolean;
  approved_at: string | null;
  declined: boolean;
  initiated_by: string;
};

function initials(name: string | null | undefined, company?: string | null): string {
  const src = (name?.trim() || company?.trim() || "?").split(/\s+/);
  return src
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

function Avatar({ peer, labelOverride }: { peer: SearchUser | null; labelOverride?: string }) {
  const label = labelOverride ?? initials(peer?.full_name, peer?.company_name);
  if (peer?.avatar_url) {
    return (
      <img
        src={peer.avatar_url}
        alt=""
        className="h-10 w-10 shrink-0 rounded-full object-cover"
      />
    );
  }
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[rgba(244,244,246,0.12)] text-xs font-medium text-ink">
      {label}
    </span>
  );
}

function RoleBadge({ role }: { role: string }) {
  const label =
    role === "investor"
      ? "INVESTOR"
      : role === "founder"
        ? "FOUNDER"
        : role === "admin"
          ? "ADMIN"
          : role.toUpperCase();
  return (
    <span className="rounded px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-ink-muted ring-1 ring-[rgba(244,244,246,0.12)]">
      {label}
    </span>
  );
}

function excludeSelf(users: SearchUser[], currentUserId: string): SearchUser[] {
  return users.filter((u) => u.user_id !== currentUserId);
}

function userListLabel(
  user: SearchUser | null | undefined,
  variant: MessagesInboxProps["variant"],
  displayNameOverride?: string | null
): string {
  if (displayNameOverride?.trim()) return displayNameOverride.trim();
  const label = formatThreadListTitle(user, { showRoleSuffix: variant === "admin" });
  if (label) return label;
  return snippetDisplayName(user) || "Unknown";
}

function conversationListLabel(
  c: Conversation,
  variant: MessagesInboxProps["variant"]
): string {
  if (c.isGroup) return c.groupName ?? "Group";
  return userListLabel(c.peer, variant, c.displayName);
}

function sameDay(a: string, b: string): boolean {
  const da = new Date(a);
  const db = new Date(b);
  return (
    da.getFullYear() === db.getFullYear() &&
    da.getMonth() === db.getMonth() &&
    da.getDate() === db.getDate()
  );
}

/** RIGHT (sent) when the authenticated user sent the message — never use receiver_id or peer ids. */
function messageIsFromSessionUser(
  message: Pick<ThreadMessage, "sender_id">,
  sessionUserId: string
): boolean {
  return message.sender_id === sessionUserId;
}

export type MessagesInboxProps = {
  /** Auth user id from the server session; reconciled client-side via supabase.auth.getUser(). */
  sessionUserId: string;
  variant: "founder" | "investor" | "admin";
  titleKey?: string;
  title?: string;
  peerParam?: "peer" | "founder";
};

export function MessagesInbox({
  sessionUserId: sessionUserIdFromServer,
  variant,
  titleKey,
  title,
  peerParam = "peer"
}: MessagesInboxProps) {
  const { t } = useLanguage();
  const params = useSearchParams();
  const isAdmin = variant === "admin";
  const isFounder = variant === "founder";

  const [sessionUserId, setSessionUserId] = useState(sessionUserIdFromServer);

  useEffect(() => {
    setSessionUserId(sessionUserIdFromServer);
  }, [sessionUserIdFromServer]);

  useEffect(() => {
    let cancelled = false;
    const supabase = createClient();
    void supabase.auth.getUser().then(({ data: { user } }) => {
      if (cancelled || !user?.id) return;
      setSessionUserId(user.id);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [filter, setFilter] = useState<"matched" | "all">("all");
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState<SearchUser[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [activePeer, setActivePeer] = useState<SearchUser | null>(null);
  const [activeDisplayName, setActiveDisplayName] = useState<string | null>(null);
  const [activeGroup, setActiveGroup] = useState<{ name: string; memberCount: number } | null>(null);
  const [thread, setThread] = useState<ThreadDetail | null>(null);
  const [messages, setMessages] = useState<ThreadMessage[]>([]);
  const [members, setMembers] = useState<SearchUser[]>([]);
  const [senders, setSenders] = useState<Record<string, SearchUser>>({});
  const [showMembers, setShowMembers] = useState(false);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [mobileShowThread, setMobileShowThread] = useState(false);
  const [newPeer, setNewPeer] = useState<SearchUser | null>(null);
  const [groupModalOpen, setGroupModalOpen] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [groupSearch, setGroupSearch] = useState("");
  const [groupSearchResults, setGroupSearchResults] = useState<SearchUser[]>([]);
  const [groupMembers, setGroupMembers] = useState<SearchUser[]>([]);
  const [creatingGroup, setCreatingGroup] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const shared = (key: string) => t(`portal.messages.${key}`);

  const loadConversations = useCallback(async () => {
    setLoadingList(true);
    const res = await fetch(`/api/messages/threads?filter=${filter}`);
    const json = await res.json().catch(() => ({}));
    if (res.ok) setConversations(json.data ?? []);
    setLoadingList(false);
  }, [filter]);

  const loadThread = useCallback(async (threadId: string) => {
    const res = await fetch(`/api/messages/threads?threadId=${threadId}`);
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return;
    setThread(json.thread ?? null);
    setMessages(json.messages ?? []);
    setMembers(json.members ?? []);
    setSenders(json.senders ?? {});
    if (json.thread?.is_group) {
      setActiveGroup({
        name: String(json.thread.group_name ?? "Group"),
        memberCount: json.memberCount ?? (json.members?.length ?? 0)
      });
      setActivePeer(null);
      setActiveDisplayName(null);
    } else {
      setActiveGroup(null);
      setActivePeer(json.peer ?? null);
      setActiveDisplayName((json.displayName as string | null) ?? null);
    }
  }, []);

  useEffect(() => {
    void loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    const peerId = params.get("peer") ?? params.get(peerParam);
    if (peerId && !activeThreadId) {
      const existing = conversations.find((c) => c.peerId === peerId);
      if (existing) {
        setActiveThreadId(existing.threadId);
        setMobileShowThread(true);
      }
    }
  }, [params, conversations, activeThreadId, peerParam]);

  useEffect(() => {
    if (activeThreadId) void loadThread(activeThreadId);
  }, [activeThreadId, loadThread]);

  useEffect(() => {
    if (!activeThreadId) return;
    const supabase = createClient();
    const channel = supabase
      .channel(`messages:${activeThreadId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `thread_id=eq.${activeThreadId}`
        },
        (payload) => {
          const row = payload.new as ThreadMessage;
          setMessages((prev) => {
            if (prev.some((m) => m.id === row.id)) return prev;
            return [...prev, row];
          });
          void loadConversations();
          void loadThread(activeThreadId);
        }
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [activeThreadId, loadConversations, loadThread]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, activeThreadId]);

  useEffect(() => {
    const q = search.trim();
    if (q.length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(() => {
      const searchUrl = isAdmin
        ? `/api/admin/messages/search?q=${encodeURIComponent(q)}`
        : `/api/messages/search-users?q=${encodeURIComponent(q)}`;
      void fetch(searchUrl)
        .then((r) => r.json())
        .then((json) => setSearchResults(excludeSelf(json.data ?? [], sessionUserId)));
    }, 300);
    return () => clearTimeout(timer);
  }, [search, sessionUserId, isAdmin]);

  useEffect(() => {
    const q = groupSearch.trim();
    if (q.length < 2) {
      setGroupSearchResults([]);
      return;
    }
    const timer = setTimeout(() => {
      const searchUrl = isAdmin
        ? `/api/admin/messages/search?q=${encodeURIComponent(q)}`
        : `/api/messages/search-users?q=${encodeURIComponent(q)}`;
      void fetch(searchUrl)
        .then((r) => r.json())
        .then((json) => setGroupSearchResults(excludeSelf(json.data ?? [], sessionUserId)));
    }, 300);
    return () => clearTimeout(timer);
  }, [groupSearch, sessionUserId, isAdmin]);

  const activeConv = conversations.find((c) => c.threadId === activeThreadId);
  const isGroupActive = Boolean(thread?.is_group || activeConv?.isGroup || activeGroup);
  const displayPeer = !isGroupActive ? activePeer ?? activeConv?.peer ?? newPeer : null;
  /** Other participant in a 1:1 thread (never the signed-in user). */
  const peerId =
    !isGroupActive
      ? (activeConv?.peerId ?? displayPeer?.user_id ?? newPeer?.user_id ?? null)
      : null;

  const coldBlocked = useMemo(() => {
    if (isAdmin || isGroupActive || !thread || !displayPeer || !isFounder) return false;
    if (thread.declined) return true;
    if (thread.matched || thread.approved_at) return false;
    if (displayPeer.role !== "investor") return false;
    if (thread.initiated_by !== sessionUserId) return false;
    const sentCount = messages.filter((m) => messageIsFromSessionUser(m, sessionUserId)).length;
    return sentCount >= 1;
  }, [thread, displayPeer, messages, sessionUserId, isGroupActive, isFounder, isAdmin]);

  const investorCanSendDirect = useMemo(() => {
    if (isAdmin || isFounder || isGroupActive) return true;
    if (!thread && newPeer) return true;
    if (!thread) return false;
    return Boolean(thread.matched || thread.approved_at || thread.initiated_by === sessionUserId);
  }, [isAdmin, isFounder, isGroupActive, thread, newPeer, sessionUserId]);

  const inputDisabled =
    isAdmin
      ? Boolean(thread?.declined)
      : isGroupActive
        ? false
        : isFounder
          ? coldBlocked || thread?.declined
          : !investorCanSendDirect || thread?.declined;

  async function openConversation(c: Conversation) {
    setNewPeer(null);
    setActiveThreadId(c.threadId);
    if (c.isGroup) {
      setActiveGroup({ name: c.groupName ?? "Group", memberCount: c.memberCount });
      setActivePeer(null);
    } else {
      setActiveGroup(null);
      setActivePeer(c.peer);
    }
    setMobileShowThread(true);
  }

  async function openNewPeer(peer: SearchUser) {
    if (peer.user_id === sessionUserId) return;
    setSearch("");
    setSearchResults([]);
    const existing = conversations.find((c) => c.peerId === peer.user_id);
    if (existing) {
      await openConversation(existing);
      return;
    }
    setNewPeer(peer);
    setActiveThreadId(null);
    setThread(null);
    setMessages([]);
    setActivePeer(peer);
    setActiveGroup(null);
    setMobileShowThread(true);
  }

  async function sendMessage() {
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true);

    let res: Response;
    if (isGroupActive && activeThreadId) {
      res = await fetch("/api/messages/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ thread_id: activeThreadId, content: text })
      });
    } else {
      const receiverId = displayPeer?.user_id;
      if (!receiverId || receiverId === sessionUserId) {
        setSending(false);
        return;
      }
      const sendUrl = isAdmin ? "/api/admin/messages/send" : "/api/messages/send";
      res = await fetch(sendUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ receiver_id: receiverId, content: text })
      });
    }

    const json = await res.json().catch(() => ({}));
    setSending(false);
    if (!res.ok) {
      alert(json.error ?? "Could not send message");
      return;
    }
    setDraft("");
    const newThreadId = (json.threadId ?? json.thread_id) as string | undefined;
    if (newThreadId) {
      setActiveThreadId(newThreadId);
      setNewPeer(null);
      await loadThread(newThreadId);
    }
    await loadConversations();
  }

  async function approve() {
    if (!activeThreadId) return;
    await fetch("/api/messages/approve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ thread_id: activeThreadId })
    });
    await loadThread(activeThreadId);
    await loadConversations();
  }

  async function decline() {
    if (!activeThreadId) return;
    await fetch("/api/messages/decline", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ thread_id: activeThreadId })
    });
    await loadThread(activeThreadId);
    await loadConversations();
  }

  async function createGroup() {
    if (!groupName.trim() || groupMembers.length < 2 || creatingGroup) return;
    setCreatingGroup(true);
    const res = await fetch("/api/messages/create-group", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        group_name: groupName.trim(),
        member_ids: groupMembers.map((m) => m.user_id)
      })
    });
    const json = await res.json().catch(() => ({}));
    setCreatingGroup(false);
    if (!res.ok) {
      alert(json.error ?? "Could not create group");
      return;
    }
    setGroupModalOpen(false);
    setGroupName("");
    setGroupMembers([]);
    setGroupSearch("");
    if (json.threadId) {
      setActiveThreadId(json.threadId);
      setMobileShowThread(true);
      await loadThread(json.threadId);
    }
    await loadConversations();
  }

  function addGroupMember(user: SearchUser) {
    if (user.user_id === sessionUserId) return;
    if (groupMembers.some((m) => m.user_id === user.user_id)) return;
    setGroupMembers((prev) => [...prev, user]);
    setGroupSearch("");
    setGroupSearchResults([]);
  }

  const listFilterQuery = search.trim().toLowerCase();
  const filteredConversations = conversations.filter((c) => {
    if (!listFilterQuery) return true;
    if (c.isGroup) {
      return (c.groupName ?? "").toLowerCase().includes(listFilterQuery);
    }
    const name = `${conversationListLabel(c, variant)} ${c.peer?.company_name ?? ""}`.toLowerCase();
    return name.includes(listFilterQuery);
  });

  const isNewConversation = Boolean(newPeer && !activeThreadId);
  const showColdIntro =
    isFounder &&
    isNewConversation &&
    newPeer?.role === "investor" &&
    !thread?.matched &&
    !thread?.approved_at;

  const showPendingActions =
    !isFounder &&
    thread &&
    !isGroupActive &&
    !thread.matched &&
    !thread.approved_at &&
    !thread.declined &&
    thread.initiated_by !== sessionUserId;

  const showThreadPanel = Boolean(activeThreadId || displayPeer || activeGroup);

  const searchPlaceholder = isAdmin
    ? "Search any user…"
    : isFounder
      ? t("portal.founder.messages.searchPlaceholder")
      : t("portal.investor.messages.searchUsers");

  const headerTitle = title ?? (titleKey ? t(titleKey) : "Messages");

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-light text-ink">{headerTitle}</h1>
      </header>

      <div className="flex h-[min(75vh,720px)] overflow-hidden rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#060608]">
        <aside
          className={`flex w-full max-w-[320px] flex-col border-r border-[rgba(244,244,246,0.08)] bg-[#0a0a0a] ${
            mobileShowThread ? "hidden md:flex" : "flex"
          }`}
        >
          <div className="flex items-start gap-2 p-3">
            <div className="relative min-w-0 flex-1">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full rounded-lg border border-[rgba(244,244,246,0.08)] bg-[#060608] px-3 py-2 text-sm text-ink"
              />
              {searchResults.length > 0 ? (
                <ul className="absolute left-0 right-0 top-full z-20 mt-1 max-h-64 overflow-y-auto rounded-lg border border-[rgba(244,244,246,0.12)] bg-[#0a0a0a] shadow-xl">
                  {searchResults.map((u) => (
                    <li key={u.user_id}>
                      <button
                        type="button"
                        onClick={() => void openNewPeer(u)}
                        className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-[rgba(244,244,246,0.06)]"
                      >
                        <Avatar peer={u} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-ink">
                            {userListLabel(u, variant)}
                          </p>
                          <p className="truncate text-xs text-ink-muted">{u.company_name}</p>
                        </div>
                        <RoleBadge role={u.role} />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
            {!isAdmin ? (
            <button
              type="button"
              title={shared("newGroup")}
              onClick={() => setGroupModalOpen(true)}
              className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-lg border border-[rgba(244,244,246,0.12)] text-lg text-ink hover:bg-[rgba(244,244,246,0.06)]"
            >
              +
            </button>
            ) : null}
          </div>

          <div className="flex gap-1 px-3 pb-2">
            {(["matched", "all"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-medium transition ${
                  filter === tab
                    ? "bg-[rgba(244,244,246,0.12)] text-ink"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                {tab === "matched"
                  ? t("portal.founder.messages.tabMatched")
                  : t("portal.founder.messages.tabAll")}
              </button>
            ))}
          </div>

          <ul className="flex-1 overflow-y-auto">
            {loadingList ? (
              <li className="space-y-2 p-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-14 animate-pulse rounded-lg bg-[rgba(244,244,246,0.06)]" />
                ))}
              </li>
            ) : filteredConversations.length === 0 ? (
              <li className="p-4 text-center text-xs text-ink-muted">
                {filter === "matched"
                  ? t("portal.founder.messages.emptyMatched")
                  : isFounder
                    ? t("portal.founder.messages.emptyAll")
                    : t("portal.investor.messages.emptyAll")}
              </li>
            ) : (
              filteredConversations.map((c) => (
                <li key={c.threadId}>
                  <button
                    type="button"
                    onClick={() => void openConversation(c)}
                    className={`flex w-full items-start gap-3 px-3 py-3 text-left transition hover:bg-[rgba(244,244,246,0.05)] ${
                      activeThreadId === c.threadId ? "bg-[rgba(244,244,246,0.08)]" : ""
                    }`}
                  >
                    {c.isGroup ? (
                      <Avatar
                        peer={null}
                        labelOverride={groupInitials(c.groupName ?? "Group")}
                      />
                    ) : (
                      <Avatar peer={c.peer} />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-medium text-ink">
                          {c.isGroup
                            ? c.groupName ?? shared("unnamedGroup")
                            : conversationListLabel(c, variant)}
                        </p>
                        {!c.isGroup && c.peer?.role && variant !== "admin" ? (
                          <RoleBadge role={c.peer.role} />
                        ) : null}
                        {c.isGroup ? (
                          <span className="text-[10px] text-ink-muted">
                            {c.memberCount} {shared("members")}
                          </span>
                        ) : null}
                      </div>
                      {!c.isGroup && c.peer?.company_name ? (
                        <p className="truncate text-[11px] text-ink-muted">{c.peer.company_name}</p>
                      ) : null}
                      <p className="truncate text-xs text-ink-muted">{c.lastMessage}</p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span className="text-[10px] text-ink-muted">{c.lastAtLabel}</span>
                      {c.pending && !c.isGroup ? (
                        <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-medium text-amber-400">
                          {t("portal.founder.messages.pending")}
                        </span>
                      ) : null}
                      {c.unread > 0 ? (
                        <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#3b82f6] px-1 text-[10px] font-semibold text-white">
                          {c.unread}
                        </span>
                      ) : null}
                    </div>
                  </button>
                </li>
              ))
            )}
          </ul>
        </aside>

        <section
          className={`flex flex-1 flex-col ${mobileShowThread ? "flex" : "hidden md:flex"}`}
        >
          {showThreadPanel ? (
            <>
              <div className="flex items-center gap-3 border-b border-[rgba(244,244,246,0.08)] px-4 py-3">
                <button
                  type="button"
                  className="text-sm text-ink-muted md:hidden"
                  onClick={() => setMobileShowThread(false)}
                >
                  ← {t("portal.founder.messages.back")}
                </button>
                {isGroupActive ? (
                  <Avatar peer={null} labelOverride={groupInitials(activeGroup?.name)} />
                ) : (
                  <Avatar peer={displayPeer} />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-ink">
                      {isGroupActive
                        ? activeGroup?.name ?? thread?.group_name
                        : userListLabel(
                            displayPeer,
                            variant,
                            activeConv?.displayName ?? activeDisplayName
                          )}
                    </p>
                    {!isGroupActive && displayPeer && variant !== "admin" ? (
                      <RoleBadge role={displayPeer.role} />
                    ) : null}
                    {!isGroupActive && (thread?.matched || thread?.approved_at) ? (
                      <span className="rounded bg-[#4ade80]/20 px-2 py-0.5 text-[10px] font-medium text-[#4ade80]">
                        {isFounder
                          ? t("portal.founder.messages.connected")
                          : t("portal.investor.messages.connected")}
                      </span>
                    ) : null}
                  </div>
                  {isGroupActive ? (
                    <p className="text-xs text-ink-muted">
                      {activeGroup?.memberCount ?? members.length} {shared("members")}
                    </p>
                  ) : displayPeer?.company_name ? (
                    <p className="text-xs text-ink-muted">{displayPeer.company_name}</p>
                  ) : null}
                </div>
                {isGroupActive ? (
                  <button
                    type="button"
                    onClick={() => setShowMembers((v) => !v)}
                    className="text-xs text-ink-muted underline hover:text-ink"
                  >
                    {shared("membersPanel")}
                  </button>
                ) : peerId && peerId !== sessionUserId ? (
                  <Link
                    href={`/portal/profile/${peerId}`}
                    className="shrink-0 text-xs text-ink-muted underline hover:text-ink"
                  >
                    {t("portal.founder.messages.viewProfile")}
                  </Link>
                ) : null}
              </div>

              {showMembers && isGroupActive ? (
                <div className="max-h-40 overflow-y-auto border-b border-[rgba(244,244,246,0.08)] bg-[rgba(244,244,246,0.03)] px-4 py-2">
                  <ul className="space-y-2">
                    {members.map((m) => (
                      <li key={m.user_id} className="flex items-center gap-2 text-sm text-ink">
                        <Avatar peer={m} />
                        <span>{userListLabel(m, variant)}</span>
                        <RoleBadge role={m.role} />
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {thread?.declined && !isGroupActive ? (
                <div className="bg-red-500/10 px-4 py-2 text-center text-xs text-red-300">
                  {t("portal.founder.messages.declined")}
                </div>
              ) : isFounder &&
                thread &&
                !isGroupActive &&
                !thread.matched &&
                !thread.approved_at &&
                thread.initiated_by === sessionUserId ? (
                <div className="bg-amber-500/10 px-4 py-2 text-center text-xs text-amber-300">
                  {t("portal.founder.messages.pendingBanner").replace(
                    "[Name]",
                    displayPeer?.full_name ?? displayPeer?.company_name ?? "them"
                  )}
                </div>
              ) : null}

              {showPendingActions ? (
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/20 bg-amber-500/10 px-4 py-2">
                  <span className="text-xs text-amber-200">
                    {t("portal.investor.messages.pendingRequest")}
                  </span>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => void approve()} className="ds-btn-primary px-3 py-1 text-xs">
                      {t("portal.investor.messages.approve")}
                    </button>
                    <button
                      type="button"
                      onClick={() => void decline()}
                      className="rounded-lg border border-[rgba(244,244,246,0.2)] px-3 py-1 text-xs text-ink-muted"
                    >
                      {t("portal.investor.messages.decline")}
                    </button>
                  </div>
                </div>
              ) : null}

              {showColdIntro ? (
                <div className="border-b border-[rgba(244,244,246,0.08)] bg-[rgba(244,244,246,0.04)] px-4 py-3 text-xs text-ink-muted">
                  {t("portal.founder.messages.coldIntro").replace(
                    "[Name]",
                    displayPeer?.full_name ?? "them"
                  )}
                </div>
              ) : null}

              <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
                {messages.map((m, idx) => {
                  const mine = messageIsFromSessionUser(m, sessionUserId);
                  const prev = messages[idx - 1];
                  const showDate = !prev || !sameDay(prev.created_at, m.created_at);
                  const senderProfile =
                    m.sender ?? senders[m.sender_id] ?? (mine ? null : displayPeer);
                  return (
                    <div key={m.id}>
                      {showDate ? (
                        <p className="my-2 text-center text-[10px] text-ink-muted">
                          {new Date(m.created_at).toLocaleDateString(undefined, {
                            weekday: "short",
                            month: "short",
                            day: "numeric"
                          })}
                        </p>
                      ) : null}
                      <div className={`flex gap-2 ${mine ? "justify-end" : "justify-start"}`}>
                        {!mine && !isGroupActive ? (
                          <Avatar
                            peer={senderProfile ?? displayPeer}
                            labelOverride={
                              senderProfile?.role === "admin" ? "NOJ" : undefined
                            }
                          />
                        ) : null}
                        {!mine && isGroupActive ? (
                          <Avatar
                            peer={senderProfile}
                            labelOverride={
                              senderProfile?.role === "admin" ? "NOJ" : undefined
                            }
                          />
                        ) : null}
                        <div className={`max-w-[80%] ${mine ? "items-end" : "items-start"} flex flex-col`}>
                          {!mine && (isGroupActive || senderProfile?.role === "admin") ? (
                            <p className="mb-0.5 text-[10px] text-ink-muted">
                              {userListLabel(senderProfile, variant) || "Member"}
                            </p>
                          ) : null}
                          <div
                            className={`rounded-2xl px-4 py-2 text-sm ${
                              mine
                                ? "bg-white text-[#060608]"
                                : "bg-[rgba(244,244,246,0.08)] text-ink-body"
                            }`}
                          >
                            {m.content}
                            <p className="mt-1 text-[10px] opacity-60">
                              {new Date(m.created_at).toLocaleTimeString(undefined, {
                                hour: "2-digit",
                                minute: "2-digit"
                              })}
                              {mine && m.read_at ? ` · ${t("portal.founder.messages.seen")}` : null}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-[rgba(244,244,246,0.08)] p-3">
                {coldBlocked ? (
                  <p className="mb-2 text-center text-xs text-ink-muted">
                    {t("portal.founder.messages.coldSent").replace(
                      "[Name]",
                      displayPeer?.full_name ?? displayPeer?.company_name ?? "them"
                    )}
                  </p>
                ) : null}
                <div className="flex gap-2">
                  <textarea
                    value={draft}
                    onChange={(e) => setDraft(e.target.value.slice(0, MAX_MESSAGE_LENGTH))}
                    disabled={Boolean(inputDisabled) || sending}
                    rows={Math.min(4, Math.max(1, draft.split("\n").length))}
                    placeholder={
                      showColdIntro
                        ? t("portal.founder.messages.introPlaceholder")
                        : isFounder
                          ? t("portal.founder.messages.placeholder")
                          : t("portal.investor.messages.placeholder")
                    }
                    className="flex-1 resize-none rounded-lg border border-[rgba(244,244,246,0.08)] bg-[#060608] px-3 py-2 text-sm disabled:opacity-50"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        void sendMessage();
                      }
                    }}
                  />
                  <button
                    type="button"
                    disabled={!draft.trim() || Boolean(inputDisabled) || sending}
                    onClick={() => void sendMessage()}
                    className="ds-btn-primary self-end px-4 py-2 text-sm disabled:opacity-40"
                  >
                    {showColdIntro
                      ? t("portal.founder.messages.sendIntro")
                      : isFounder
                        ? t("portal.founder.messages.send")
                        : t("portal.investor.messages.send")}
                  </button>
                </div>
                <p className="mt-1 text-right text-[10px] text-ink-muted">
                  {draft.length} / {MAX_MESSAGE_LENGTH}
                </p>
              </div>
            </>
          ) : (
            <p className="m-auto text-sm text-ink-muted">
              {isFounder
                ? t("portal.founder.messages.select")
                : t("portal.investor.messages.select")}
            </p>
          )}
        </section>
      </div>

      {groupModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[rgba(244,244,246,0.12)] bg-[#0a0a0a] p-5 shadow-xl">
            <h2 className="font-display text-lg text-ink">{shared("newGroup")}</h2>
            <label className="mt-4 block text-xs text-ink-muted">{shared("groupName")}</label>
            <input
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[rgba(244,244,246,0.08)] bg-[#060608] px-3 py-2 text-sm"
            />
            <label className="mt-4 block text-xs text-ink-muted">{shared("addMembers")}</label>
            <div className="relative mt-1">
              <input
                value={groupSearch}
                onChange={(e) => setGroupSearch(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full rounded-lg border border-[rgba(244,244,246,0.08)] bg-[#060608] px-3 py-2 text-sm"
              />
              {groupSearchResults.length > 0 ? (
                <ul className="absolute left-0 right-0 top-full z-10 mt-1 max-h-40 overflow-y-auto rounded-lg border border-[rgba(244,244,246,0.12)] bg-[#060608]">
                  {groupSearchResults.map((u) => (
                    <li key={u.user_id}>
                      <button
                        type="button"
                        onClick={() => addGroupMember(u)}
                        className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-[rgba(244,244,246,0.06)]"
                      >
                        <Avatar peer={u} />
                        <span>{u.full_name ?? u.company_name}</span>
                        <RoleBadge role={u.role} />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
            {groupMembers.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {groupMembers.map((m) => (
                  <span
                    key={m.user_id}
                    className="inline-flex items-center gap-1 rounded-full bg-[rgba(244,244,246,0.1)] px-2 py-1 text-xs"
                  >
                    {m.full_name ?? m.company_name}
                    <button
                      type="button"
                      onClick={() =>
                        setGroupMembers((prev) => prev.filter((x) => x.user_id !== m.user_id))
                      }
                      className="text-ink-muted hover:text-ink"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            ) : null}
            <p className="mt-2 text-[10px] text-ink-muted">{shared("minMembers")}</p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setGroupModalOpen(false)}
                className="rounded-lg px-3 py-2 text-sm text-ink-muted"
              >
                {shared("cancel")}
              </button>
              <button
                type="button"
                disabled={!groupName.trim() || groupMembers.length < 2 || creatingGroup}
                onClick={() => void createGroup()}
                className="ds-btn-primary px-4 py-2 text-sm disabled:opacity-40"
              >
                {shared("createGroup")}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
