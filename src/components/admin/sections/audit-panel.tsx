"use client";

import { useCallback, useEffect, useState } from "react";
import { adminFetch } from "@/hooks/use-admin-api";
import { AdminButton, AdminCard, AdminError, AdminSkeleton } from "@/components/admin/ui";

type AuditRow = {
  id: string;
  action: string;
  target_type: string;
  target_id: string | null;
  target_user_id: string | null;
  actor_user_id: string;
  details: Record<string, unknown>;
  created_at: string;
};

type ErrorRow = {
  id: string;
  source: string;
  message: string;
  created_at: string;
};

export function AuditPanel() {
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [errors, setErrors] = useState<ErrorRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionFilter, setActionFilter] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (actionFilter) params.set("action", actionFilter);
    const [auditRes, healthRes] = await Promise.all([
      adminFetch<AuditRow[]>(`/api/admin/audit?${params}`),
      adminFetch<{ recentErrors: ErrorRow[] }>("/api/admin/health")
    ]);
    if (auditRes.error) setError(auditRes.error);
    else setLogs(auditRes.data ?? []);
    setErrors(healthRes.data?.recentErrors ?? []);
    setLoading(false);
  }, [actionFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#fafafa]">Audit Log</h1>
      <div className="flex flex-wrap gap-2">
        <input
          className="rounded-full border border-[rgba(244,244,246,0.12)] bg-[#0a0a0a] px-4 py-2 text-sm text-white"
          placeholder="Filter by action"
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
        />
        <AdminButton variant="ghost" onClick={() => void load()}>
          Apply
        </AdminButton>
        <a href="/api/admin/audit/export" className="self-center text-sm text-[#a1a1aa] hover:text-white">
          Export CSV
        </a>
      </div>
      {loading ? <AdminSkeleton rows={5} /> : null}
      {error ? <AdminError message={error} onRetry={load} /> : null}
      <AdminCard title="Admin actions">
        <div className="max-h-96 space-y-2 overflow-y-auto text-sm">
          {logs.map((l) => (
            <div key={l.id} className="border-b border-[rgba(244,244,246,0.06)] py-2">
              <p className="text-[#fafafa]">
                {l.action} · {l.target_type}
                {l.target_id ? ` (${l.target_id.slice(0, 8)})` : ""}
              </p>
              <p className="text-xs text-[#71717a]">{new Date(l.created_at).toLocaleString()}</p>
            </div>
          ))}
        </div>
      </AdminCard>
      <AdminCard title="Error logs">
        <div className="space-y-2 text-sm">
          {errors.map((e) => (
            <div key={e.id} className="rounded-lg border border-red-500/20 bg-red-500/5 p-3">
              <p className="text-red-200">
                [{e.source}] {e.message}
              </p>
              <p className="text-xs text-[#71717a]">{new Date(e.created_at).toLocaleString()}</p>
            </div>
          ))}
          {!errors.length ? <p className="text-[#71717a]">No recent errors</p> : null}
        </div>
      </AdminCard>
    </div>
  );
}
