"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminButton, AdminCard, AdminError, AdminSkeleton, useAdminToast } from "@/components/admin/ui";

export function AdminHealthView() {
  const { toast } = useAdminToast();
  const [data, setData] = useState<{
    supabase: { ok: boolean; latencyMs: number };
    envStatus: { key: string; configured: boolean }[];
    recentErrors: Record<string, unknown>[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/health");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed");
      setData(json.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function runCheck() {
    const res = await fetch("/api/admin/health", { method: "POST" });
    const json = await res.json();
    if (!res.ok) {
      toast("error", json.error ?? "Check failed");
      return;
    }
    toast("success", json.data?.ok ? "All checks passed" : "Some checks failed — see error log");
    void load();
  }

  if (loading) return <AdminSkeleton rows={6} />;
  if (error) return <AdminError message={error} onRetry={() => void load()} />;
  if (!data) return null;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#fafafa]">System Health</h1>
        </div>
        <AdminButton onClick={() => void runCheck()}>Run health check</AdminButton>
      </header>

      <AdminCard title="Supabase">
        <p className="text-sm">
          Status:{" "}
          <span className={data.supabase.ok ? "text-emerald-400" : "text-red-400"}>
            {data.supabase.ok ? "OK" : "Error"}
          </span>
          {" · "}
          {data.supabase.latencyMs}ms
        </p>
      </AdminCard>

      <AdminCard title="Environment keys (configured only — values never shown)">
        <ul className="grid gap-2 sm:grid-cols-2">
          {data.envStatus.map((e) => (
            <li key={e.key} className="flex items-center justify-between rounded-lg bg-[#0a0a0a] px-3 py-2 text-sm">
              <span className="font-mono text-xs text-[#a1a1aa]">{e.key}</span>
              <span className={e.configured ? "text-emerald-400" : "text-red-400"}>
                {e.configured ? "✓" : "✗"}
              </span>
            </li>
          ))}
        </ul>
      </AdminCard>

      <AdminCard title="Recent errors">
        <ul className="space-y-2 text-sm">
          {(data.recentErrors ?? []).map((e, i) => (
            <li key={i} className="rounded-lg bg-[#0a0a0a] px-3 py-2 text-[#d4d4d8]">
              {String(e.message)}
            </li>
          ))}
        </ul>
      </AdminCard>
    </div>
  );
}
