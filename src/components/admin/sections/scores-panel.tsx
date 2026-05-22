"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useState } from "react";
import { useAdminApi, adminFetch } from "@/hooks/use-admin-api";
import { AdminButton, AdminCard, AdminError, AdminSkeleton, StatCard, StatGrid, useAdminToast } from "@/components/admin/ui";

type ScoresData = {
  rows: { id: string; package_id: string; total_score: number; created_at: string }[];
  stats: { count: number; average: number; max: number };
  histogram: { range: string; count: number }[];
  distribution: { package_id: string; score: number; created_at: string }[];
};

export function ScoresPanel() {
  const { toast } = useAdminToast();
  const { data, error, loading, reload } = useAdminApi<ScoresData>("/api/admin/scores");
  const [overrideId, setOverrideId] = useState("");
  const [overrideScore, setOverrideScore] = useState(75);

  async function reEvaluate(packageId: string) {
    const res = await fetch("/api/ai/noj-score", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ package_id: packageId })
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) toast("error", json.error ?? "Re-evaluate failed");
    else {
      toast("success", `Score: ${json.data?.total_score ?? "ok"}`);
      reload();
    }
  }

  async function applyOverride() {
    const { error: err } = await adminFetch("/api/admin/scores", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ score_id: overrideId, total_score: overrideScore })
    });
    if (err) toast("error", err);
    else {
      toast("success", "Score overridden");
      reload();
    }
  }

  if (loading) return <AdminSkeleton rows={6} />;
  if (error) return <AdminError message={error} onRetry={reload} />;
  if (!data) return null;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#fafafa]">NOJ Score Management</h1>
      <StatGrid>
        <StatCard label="Total scores" value={data.stats.count} />
        <StatCard label="Average" value={data.stats.average} />
        <StatCard label="Max" value={data.stats.max} />
      </StatGrid>
      <div className="grid gap-4 lg:grid-cols-2">
        <AdminCard title="Score distribution">
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.histogram}>
                <XAxis dataKey="range" tick={{ fill: "#71717a", fontSize: 10 }} />
                <YAxis tick={{ fill: "#71717a", fontSize: 10 }} />
                <Tooltip contentStyle={{ background: "#0f0f11", border: "1px solid #262626" }} />
                <Bar dataKey="count" fill="#fafafa" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </AdminCard>
        <AdminCard title="Override score">
          <input
            className="mb-2 w-full rounded-lg border border-[rgba(244,244,246,0.12)] bg-[#0a0a0a] p-2 text-sm text-white"
            placeholder="Score UUID"
            value={overrideId}
            onChange={(e) => setOverrideId(e.target.value)}
          />
          <input
            type="number"
            min={0}
            max={100}
            className="mb-3 w-full rounded-lg border border-[rgba(244,244,246,0.12)] bg-[#0a0a0a] p-2 text-sm text-white"
            value={overrideScore}
            onChange={(e) => setOverrideScore(Number(e.target.value))}
          />
          <AdminButton onClick={() => void applyOverride()}>Apply override</AdminButton>
        </AdminCard>
      </div>
      <AdminCard title="Recent scores">
        <div className="space-y-2 text-sm">
          {data.rows.slice(0, 30).map((r) => (
            <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(244,244,246,0.06)] py-2">
              <span>
                {r.total_score}/100 · pkg {r.package_id.slice(0, 8)}
              </span>
              <AdminButton variant="ghost" onClick={() => void reEvaluate(r.package_id)}>
                Re-evaluate
              </AdminButton>
            </div>
          ))}
        </div>
      </AdminCard>
    </div>
  );
}
