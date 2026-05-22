"use client";

import { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
import {
  AdminButton,
  AdminCard,
  AdminError,
  AdminSkeleton,
  useAdminToast
} from "@/components/admin/ui";
import { MAX_MESSAGE_LENGTH } from "@/lib/messages";

type SearchUser = {
  user_id: string;
  full_name: string | null;
  company_name?: string | null;
  role: string;
};

export function AdminMessagesView({ adminUserId }: { adminUserId: string }) {
  const { toast } = useAdminToast();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<SearchUser[]>([]);
  const [selected, setSelected] = useState<SearchUser | null>(null);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  const search = useCallback(async () => {
    if (q.length < 2) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/messages/search?q=${encodeURIComponent(q)}`);
      const json = await res.json();
      setResults(json.data ?? []);
    } finally {
      setLoading(false);
    }
  }, [q]);

  useEffect(() => {
    const t = setTimeout(() => void search(), 300);
    return () => clearTimeout(t);
  }, [search]);

  async function send() {
    if (!selected || !content.trim()) return;
    const res = await fetch("/api/admin/messages/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ receiver_id: selected.user_id, content: content.trim() })
    });
    const json = await res.json();
    if (!res.ok) {
      toast("error", json.error ?? "Send failed");
      return;
    }
    toast("success", "Sent as NOJ Capital Admin");
    setContent("");
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-bold text-[#fafafa]">Messages</h1>
        <p className="mt-1 text-sm text-[#a1a1aa]">
          Admin outbound — sender displays as NOJ Capital Admin (no cold limits)
        </p>
      </header>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717a]" />
        <input
          className="w-full rounded-full border border-[rgba(244,244,246,0.12)] bg-[#0a0a0a] py-2 pl-10 pr-4 text-sm text-white"
          placeholder="Search any user…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {loading ? <AdminSkeleton rows={4} /> : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <AdminCard title="Users">
          <ul className="max-h-64 space-y-1 overflow-y-auto">
            {results.map((u) => (
              <li key={u.user_id}>
                <button
                  type="button"
                  onClick={() => setSelected(u)}
                  className={`w-full rounded-lg px-3 py-2 text-left text-sm ${
                    selected?.user_id === u.user_id ? "bg-white/10 text-white" : "hover:bg-white/5 text-[#a1a1aa]"
                  }`}
                >
                  {u.full_name || u.company_name || u.user_id.slice(0, 8)}
                  <span className="ml-2 text-xs capitalize opacity-60">{u.role}</span>
                </button>
              </li>
            ))}
          </ul>
        </AdminCard>

        <AdminCard title={selected ? `Message ${selected.full_name ?? ""}` : "Compose"}>
          {selected ? (
            <>
              <textarea
                className="min-h-[120px] w-full rounded-xl border border-[rgba(244,244,246,0.12)] bg-[#0a0a0a] p-3 text-sm text-white"
                maxLength={MAX_MESSAGE_LENGTH}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write as NOJ Capital Admin…"
              />
              <AdminButton className="mt-3" onClick={() => void send()} disabled={!content.trim()}>
                Send
              </AdminButton>
            </>
          ) : (
            <p className="text-sm text-[#71717a]">Select a user to message.</p>
          )}
        </AdminCard>
      </div>
    </div>
  );
}
