"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLanguage } from "@/lib/language-context";

type Conversation = {
  peerId: string;
  lastMessage: string;
  lastAt: string;
  unread: number;
  packageId: string | null;
  founder?: { full_name?: string; company_name?: string };
};

type Message = {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  created_at: string;
  read_at: string | null;
};

const SUGGESTIONS = [
  "Hi, I reviewed your package and I'm interested in learning more about your traction.",
  "Your NOJ Score caught my attention. Can we schedule a call to discuss your financials?",
  "I'd like to learn more about your go-to-market strategy."
];

export function InvestorMessagesView({ userId }: { userId: string }) {
  const { t } = useLanguage();
  const params = useSearchParams();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activePeer, setActivePeer] = useState<string | null>(params.get("founder"));
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");

  const loadConversations = useCallback(async () => {
    const res = await fetch("/api/investor/messages");
    const json = await res.json().catch(() => ({}));
    if (res.ok) setConversations(json.data ?? []);
  }, []);

  const loadThread = useCallback(async (peerId: string) => {
    const res = await fetch(`/api/investor/messages?peer=${peerId}`);
    const json = await res.json().catch(() => ({}));
    if (res.ok) setMessages(json.data ?? []);
  }, []);

  useEffect(() => {
    void loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    if (activePeer) void loadThread(activePeer);
  }, [activePeer, loadThread]);

  async function send() {
    if (!activePeer || !draft.trim()) return;
    await fetch("/api/investor/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ receiver_id: activePeer, content: draft.trim() })
    });
    setDraft("");
    await loadThread(activePeer);
    await loadConversations();
  }

  const filtered = conversations.filter((c) => {
    const name = `${c.founder?.company_name ?? ""} ${c.founder?.full_name ?? ""}`.toLowerCase();
    return name.includes(search.toLowerCase());
  });

  const active = conversations.find((c) => c.peerId === activePeer);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-light text-ink">{t("portal.investor.nav.messages")}</h1>
      </header>
      <div className="flex h-[min(70vh,640px)] overflow-hidden rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0f0f11]">
        <aside className="flex w-full max-w-[320px] flex-col border-r border-[rgba(244,244,246,0.08)]">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("portal.investor.messages.search")}
            className="m-3 rounded-lg border border-[rgba(244,244,246,0.08)] bg-[#060608] px-3 py-2 text-sm"
          />
          <ul className="flex-1 overflow-y-auto">
            {filtered.map((c) => (
              <li key={c.peerId}>
                <button
                  type="button"
                  onClick={() => setActivePeer(c.peerId)}
                  className={`w-full px-4 py-3 text-left transition hover:bg-[rgba(244,244,246,0.05)] ${
                    activePeer === c.peerId ? "bg-[rgba(244,244,246,0.08)]" : ""
                  }`}
                >
                  <p className="font-medium text-ink">{c.founder?.company_name ?? "Founder"}</p>
                  <p className="truncate text-xs text-ink-muted">{c.lastMessage}</p>
                  {c.unread > 0 ? (
                    <span className="mt-1 inline-block h-2 w-2 rounded-full bg-sky-400" />
                  ) : null}
                </button>
              </li>
            ))}
          </ul>
        </aside>
        <section className="flex flex-1 flex-col">
          {activePeer ? (
            <>
              <div className="border-b border-[rgba(244,244,246,0.08)] px-4 py-3">
                <p className="font-medium text-ink">{active?.founder?.company_name}</p>
                <p className="text-xs text-ink-muted">{active?.founder?.full_name}</p>
              </div>
              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {messages.length === 0
                  ? SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setDraft(s)}
                        className="block w-full rounded-lg border border-dashed border-[rgba(244,244,246,0.12)] p-3 text-left text-xs text-ink-muted hover:border-[rgba(244,244,246,0.2)]"
                      >
                        {s}
                      </button>
                    ))
                  : messages.map((m) => {
                      const mine = m.sender_id === userId;
                      return (
                        <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                          <div
                            className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                              mine ? "bg-ink-primary text-on-primary" : "bg-[rgba(244,244,246,0.08)] text-ink-body"
                            }`}
                          >
                            {m.content}
                            <p className="mt-1 text-[10px] opacity-60">
                              {new Date(m.created_at).toLocaleString()}
                              {mine ? (m.read_at ? " ✓✓" : " ✓") : null}
                            </p>
                          </div>
                        </div>
                      );
                    })}
              </div>
              <div className="flex gap-2 border-t border-[rgba(244,244,246,0.08)] p-3">
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  className="flex-1 rounded-lg border border-[rgba(244,244,246,0.08)] bg-[#060608] px-3 py-2 text-sm"
                  placeholder={t("portal.investor.messages.placeholder")}
                  onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), void send())}
                />
                <button type="button" onClick={() => void send()} className="ds-btn-primary px-4 py-2 text-sm">
                  {t("portal.investor.messages.send")}
                </button>
              </div>
            </>
          ) : (
            <p className="m-auto text-sm text-ink-muted">{t("portal.investor.messages.select")}</p>
          )}
        </section>
      </div>
    </div>
  );
}