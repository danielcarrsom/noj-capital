"use client";

import { useState } from "react";
import { useAdminApi, adminFetch } from "@/hooks/use-admin-api";
import { AdminButton, AdminCard, AdminError, AdminSkeleton, StatCard, StatGrid } from "@/components/admin/ui";

type HealthData = {
  supabase: { ok: boolean; latencyMs: number };
  envStatus: { key: string; configured: boolean }[];
  recentErrors: { id: string; message: string; source: string; created_at: string }[];
};

export function HealthPanel() {
  const { data, error, loading, reload } = useAdminApi<HealthData>("/api/admin/health");
  const [checkResult, setCheckResult] = useState<Record<string, boolean> | null>(null);
  const [checking, setChecking] = useState(false);

  async function runCheck() {
    setChecking(true);
    const { data: res, error: err } = await adminFetch<{ checks: Record<string, boolean>; ok: boolean }>(
      "/api/admin/health",
      { method: "POST" }
    );
    if (!err && res) setCheckResult(res.checks);
    setChecking(false);
    reload();
  }

  if (loading && !data) return <AdminSkeleton rows={5} />;
  if (error) return <AdminError message={error} onRetry={reload} />;
  if (!data) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-[#fafafa]">System Health</h1>
        <AdminButton loading={checking} onClick={() => void runCheck()}>
          Run health check
        </AdminButton>
      </div>
      <StatGrid>
        <StatCard
          label="Supabase"
          value={data.supabase.ok ? "OK" : "Down"}
          sub={`${data.supabase.latencyMs}ms`}
        />
        <StatCard
          label="Env keys"
          value={`${data.envStatus.filter((e) => e.configured).length}/${data.envStatus.length}`}
          sub="Configured (values hidden)"
        />
      </StatGrid>
      {checkResult ? (
        <AdminCard title="Last check">
          <ul className="text-sm text-[#d4d4d8]">
            {Object.entries(checkResult).map(([k, v]) => (
              <li key={k}>
                {k}: {v ? "✓" : "✗"}
              </li>
            ))}
          </ul>
        </AdminCard>
      ) : null}
      <AdminCard title="Environment">
        <ul className="grid gap-2 text-sm md:grid-cols-2">
          {data.envStatus.map((e) => (
            <li key={e.key} className="flex justify-between rounded-lg border border-[rgba(244,244,246,0.06)] px-3 py-2">
              <span className="font-mono text-xs text-[#a1a1aa]">{e.key}</span>
              <span className={e.configured ? "text-emerald-400" : "text-red-400"}>
                {e.configured ? "set" : "missing"}
              </span>
            </li>
          ))}
        </ul>
      </AdminCard>
      <AdminCard title="Recent errors">
        <div className="space-y-2 text-sm">
          {data.recentErrors.map((e) => (
            <div key={e.id} className="border-b border-[rgba(244,244,246,0.06)] py-2 text-[#d4d4d8]">
              [{e.source}] {e.message}
            </div>
          ))}
          {!data.recentErrors.length ? <p className="text-[#71717a]">No errors logged</p> : null}
        </div>
      </AdminCard>
    </div>
  );
}
