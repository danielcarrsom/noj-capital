"use client";

import { useCallback, useEffect, useState } from "react";
import { adminFetch } from "@/hooks/use-admin-api";
import { AdminButton, AdminCard, useAdminToast } from "@/components/admin/ui";

type SearchUser = {
  user_id: string;
  full_name: string | null;
  company_name?: string | null;
  role: string;
};

export function MessagesPanel({ adminUserId }: { adminUserId: string }) {
  const { toast } = useAdminToast();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<SearchUser[]>([]);
  const [selected, setSelected] = useState<SearchUser | null>(null);
  const [draft, setDraft] = useState("");

  const search = useCallback(async () => {
    if (q.length < 2) return;
    const { data } = await adminFetch<SearchUser[]>(`/api/admin/messages/search?q=${encodeURIComponent(q)}`);
    setResults(data ?? []);
  }, [q]);

  useEffect(() => {
    const t = setTimeout(() => void search(), 300);
    return () => clearTimeout(t);
  }, [search]);

  async function send() {
    if (!selected || !draft.trim()) return;
    const { error } = await adminFetch("/api/admin/messages/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ receiver_id: selected.user_id, content: draft })
    });
    if (error) toast("error", error);
    else {
      toast("success", "Sent as NOJ Capital Admin");
      setDraft("");
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#fafafa]">Messages</h1>
      <p className="text-sm text-[#a1a1aa]">
        Admin outbound as <strong className="text-white">NOJ Capital Admin</strong> — no cold-message limits.
      </p>
      <AdminCard title="Find user">
        <input
          className="w-full rounded-lg border border-[rgba(244,244,246,0.12)] bg-[#0a0a0a] p-2 text-sm text-white"
          placeholder="Search founders or investors…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <ul className="mt-3 max-h-48 space-y-1 overflow-y-auto text-sm">
          {results.map((u) => (
            <li key={u.user_id}>
              <button
                type="button"
                className={`w-full rounded-lg px-3 py-2 text-left hover:bg-[rgba(244,244,246,0.06)] ${selected?.user_id === u.user_id ? "bg-[rgba(244,244,246,0.1)]" : ""}`}
                onClick={() => setSelected(u)}
              >
                {u.full_name || u.company_name || u.user_id.slice(0, 8)} · {u.role}
              </button>
            </li>
          ))}
        </ul>
      </AdminCard>
      {selected ? (
        <AdminCard title={`Message ${selected.full_name ?? selected.user_id.slice(0, 8)}`}>
          <textarea
            className="mb-3 min-h-[120px] w-full rounded-lg border border-[rgba(244,244,246,0.12)] bg-[#0a0a0a] p-3 text-sm text-white"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write your message…"
          />
          <AdminButton onClick={() => void send()}>Send</AdminButton>
        </AdminCard>
      ) : null}
      <p className="text-xs text-[#52525b]">Signed in as admin {adminUserId.slice(0, 8)}…</p>
    </div>
  );
}
