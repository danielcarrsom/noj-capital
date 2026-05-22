"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useState } from "react";
import { useAdminApi, adminFetch } from "@/hooks/use-admin-api";
import { AdminButton, AdminCard, AdminError, AdminSkeleton, StatCard, StatGrid, useAdminToast } from "@/components/admin/ui";

type FounderSummary = {
  full_name: string | null;
  company_name: string | null;
};

type ScoreRow = {
  id: string;
  user_id: string;
  overall_score: number;
  confidence_level: string | null;
  breakdown: Record<string, unknown> | null;
  flags: Record<string, unknown> | null;
  recommendations: unknown;
  generated_at: string;
  founder: FounderSummary | null;
};

type ScoresData = {
  scores: ScoreRow[];
  stats: { count: number; average: number; max: number };
  histogram: { bucket: string; count: number }[];
};

function founderLabel(s: ScoreRow): string {
  const fp = s.founder;
  if (fp?.company_name) return fp.company_name;
  if (fp?.full_name) return fp.full_name;
  return `${s.user_id.slice(0, 8)}…`;
}

function JsonBlock({ title, value }: { title: string; value: unknown }) {
  const text =
    value == null
      ? "—"
      : typeof value === "string"
        ? value
        : JSON.stringify(value, null, 2);
  return (
    <div>
      <h4 className="mb-1 text-xs font-semibold uppercase tracking-wide text-[#71717a]">{title}</h4>
      <pre className="max-h-40 overflow-auto rounded-lg border border-[rgba(244,244,246,0.08)] bg-[#0a0a0a] p-2 text-xs text-[#d4d4d8]">
        {text}
      </pre>
    </div>
  );
}

export function ScoresPanel() {
  const { toast } = useAdminToast();
  const { data, error, loading, reload } = useAdminApi<ScoresData>("/api/admin/scores");
  const [overrideId, setOverrideId] = useState("");
  const [overrideScore, setOverrideScore] = useState(75);
  const [detailScore, setDetailScore] = useState<ScoreRow | null>(null);

  async function reEvaluate(userId: string) {
    const res = await fetch("/api/admin/scores/re-evaluate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: userId })
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) toast("error", (json as { error?: string }).error ?? "Re-evaluate failed");
    else {
      const score = (json as { data?: { data?: { total_score?: number } } }).data?.data?.total_score;
      toast("success", score != null ? `Score: ${score}` : "Re-evaluated");
      reload();
    }
  }

  async function applyOverride() {
    if (!overrideId.trim()) {
      toast("error", "Enter a score UUID");
      return;
    }
    const { error: err } = await adminFetch(`/api/admin/scores/${overrideId.trim()}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ overall_score: overrideScore })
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

  const rows = data.scores ?? [];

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
                <XAxis dataKey="bucket" tick={{ fill: "#71717a", fontSize: 10 }} />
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
          {rows.slice(0, 30).map((r) => (
            <div
              key={r.id}
              className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(244,244,246,0.06)] py-2"
            >
              <span>
                {r.overall_score}/100 · {founderLabel(r)}
                {r.confidence_level ? ` · ${r.confidence_level}` : ""}
              </span>
              <div className="flex gap-1">
                <AdminButton variant="ghost" onClick={() => setDetailScore(r)}>
                  Breakdown
                </AdminButton>
                <AdminButton variant="ghost" onClick={() => void reEvaluate(r.user_id)}>
                  Re-evaluate
                </AdminButton>
              </div>
            </div>
          ))}
        </div>
      </AdminCard>

      {detailScore ? (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[rgba(244,244,246,0.1)] bg-[#0f0f11] p-6">
            <h3 className="font-semibold text-white">Breakdown · {founderLabel(detailScore)}</h3>
            <div className="mt-4 space-y-4">
              <JsonBlock title="Breakdown" value={detailScore.breakdown} />
              <JsonBlock title="Flags" value={detailScore.flags} />
              <JsonBlock title="Recommendations" value={detailScore.recommendations} />
            </div>
            <div className="mt-4">
              <AdminButton variant="ghost" onClick={() => setDetailScore(null)}>
                Close
              </AdminButton>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
