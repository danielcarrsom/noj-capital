"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminCard, AdminError, AdminSkeleton } from "@/components/admin/ui";
import { formatDate } from "@/lib/admin/format";

type AuditRow = {
  id: string;
  action: string;
  target_type: string;
  target_id: string | null;
  target_user_id: string | null;
  actor_user_id: string;
  created_at: string;
  details?: Record<string, unknown>;
  payload?: Record<string, unknown>;
};

export function AdminAuditView() {
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [errors, setErrors] = useState<Record<string, unknown>[]>([]);
  const [actionFilter, setActionFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (actionFilter) params.set("action", actionFilter);
      const [auditRes, errRes] = await Promise.all([
        fetch(`/api/admin/audit?${params}`),
        fetch("/api/admin/error-logs?limit=20")
      ]);
      const auditJson = await auditRes.json();
      const errJson = await errRes.json();
      if (!auditRes.ok) throw new Error(auditJson.error ?? "Failed");
      setLogs(auditJson.data ?? []);
      setErrors(errJson.data ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setLoading(false);
    }
  }, [actionFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-bold text-[#fafafa]">Audit Log</h1>
      </header>

      <input
        className="w-full max-w-xs rounded-full border border-[rgba(244,244,246,0.12)] bg-[#0a0a0a] px-4 py-2 text-sm text-white"
        placeholder="Filter by action…"
        value={actionFilter}
        onChange={(e) => setActionFilter(e.target.value)}
      />

      {loading ? (
        <AdminSkeleton rows={8} />
      ) : error ? (
        <AdminError message={error} onRetry={() => void load()} />
      ) : (
        <>
          <AdminCard title="Admin actions">
            <ul className="max-h-96 space-y-2 overflow-y-auto text-sm">
              {logs.map((l) => (
                <li key={l.id} className="rounded-lg bg-[#0a0a0a] px-3 py-2">
                  <div className="flex justify-between gap-2">
                    <span className="font-medium text-white">{l.action}</span>
                    <span className="text-xs text-[#71717a]">{formatDate(l.created_at)}</span>
                  </div>
                  <p className="text-xs text-[#a1a1aa]">
                    {l.target_type}
                    {l.target_id ? ` · ${l.target_id.slice(0, 8)}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          </AdminCard>

          <AdminCard title="Error logs">
            <ul className="space-y-2 text-sm">
              {errors.length === 0 ? (
                <p className="text-[#71717a]">No error logs (apply phase22 migration if table missing).</p>
              ) : (
                errors.map((e, i) => (
                  <li key={i} className="rounded-lg bg-red-950/30 px-3 py-2 text-red-200">
                    <span className="font-medium">{String(e.source)}</span>: {String(e.message)}
                  </li>
                ))
              )}
            </ul>
          </AdminCard>
        </>
      )}
    </div>
  );
}
