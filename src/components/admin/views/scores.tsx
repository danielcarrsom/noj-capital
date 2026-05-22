"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip
} from "recharts";
import {
  AdminButton,
  AdminCard,
  AdminError,
  AdminSkeleton,
  StatCard,
  StatGrid,
  useAdminToast
} from "@/components/admin/ui";

type FounderSummary = {
  full_name: string | null;
  company_name: string | null;
  country: string | null;
};

type Score = {
  id: string;
  user_id: string;
  overall_score: number;
  confidence_level: string | null;
  verified_coverage_pct: number | null;
  breakdown: Record<string, unknown> | null;
  flags: Record<string, unknown> | null;
  recommendations: unknown;
  generated_at: string;
  approved_by: string | null;
  founder: FounderSummary | null;
};

function founderLabel(s: Score): string {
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
      <pre className="max-h-48 overflow-auto rounded-lg border border-[rgba(244,244,246,0.08)] bg-[#0a0a0a] p-3 text-xs text-[#d4d4d8]">
        {text}
      </pre>
    </div>
  );
}

export function AdminScoresView() {
  const { toast } = useAdminToast();
  const [scores, setScores] = useState<Score[]>([]);
  const [histogram, setHistogram] = useState<{ bucket: string; count: number }[]>([]);
  const [stats, setStats] = useState({ count: 0, average: 0, max: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [overrideId, setOverrideId] = useState<string | null>(null);
  const [overrideVal, setOverrideVal] = useState(75);
  const [detailScore, setDetailScore] = useState<Score | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/scores");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed");
      setScores(json.data?.scores ?? []);
      setHistogram(json.data?.histogram ?? []);
      setStats(json.data?.stats ?? { count: 0, average: 0, max: 0 });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function saveOverride() {
    if (!overrideId) return;
    const res = await fetch(`/api/admin/scores/${overrideId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ overall_score: overrideVal })
    });
    if (!res.ok) {
      toast("error", "Override failed");
      return;
    }
    toast("success", "Score overridden");
    setOverrideId(null);
    void load();
  }

  async function reEvaluate(userId: string) {
    const res = await fetch("/api/admin/scores/re-evaluate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: userId })
    });
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      toast("error", (json as { error?: string }).error ?? "Re-evaluate failed");
      return;
    }
    toast("success", "NOJ score re-generated");
    void load();
  }

  if (loading) return <AdminSkeleton rows={8} />;
  if (error) return <AdminError message={error} onRetry={() => void load()} />;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-bold text-[#fafafa]">NOJ Score Management</h1>
      </header>

      <StatGrid>
        <StatCard label="Total scores" value={stats.count} />
        <StatCard label="Average" value={stats.average} />
        <StatCard label="Max" value={stats.max} />
      </StatGrid>

      <AdminCard title="Score distribution">
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={histogram}>
              <XAxis dataKey="bucket" tick={{ fill: "#71717a", fontSize: 10 }} />
              <YAxis tick={{ fill: "#71717a", fontSize: 10 }} />
              <Tooltip contentStyle={{ background: "#0f0f11", border: "1px solid rgba(244,244,246,0.1)" }} />
              <Bar dataKey="count" fill="#fafafa" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </AdminCard>

      <AdminCard title="Recent scores">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase text-[#71717a]">
                <th className="pb-2">Founder</th>
                <th className="pb-2">Score</th>
                <th className="pb-2">Confidence</th>
                <th className="pb-2">Generated</th>
                <th className="pb-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {scores.slice(0, 50).map((s) => (
                <tr key={s.id} className="border-t border-[rgba(244,244,246,0.06)]">
                  <td className="py-2">
                    <div className="font-medium text-white">{founderLabel(s)}</div>
                    <div className="font-mono text-xs text-[#71717a]">{s.user_id.slice(0, 8)}…</div>
                  </td>
                  <td className="py-2 font-bold">{s.overall_score}</td>
                  <td className="py-2 text-[#a1a1aa]">{s.confidence_level ?? "—"}</td>
                  <td className="py-2 text-[#a1a1aa]">
                    {new Date(s.generated_at).toLocaleDateString()}
                  </td>
                  <td className="py-2">
                    <div className="flex flex-wrap gap-1">
                      <AdminButton variant="ghost" onClick={() => setDetailScore(s)}>
                        Breakdown
                      </AdminButton>
                      <AdminButton variant="ghost" onClick={() => setOverrideId(s.id)}>
                        Override
                      </AdminButton>
                      <AdminButton variant="ghost" onClick={() => void reEvaluate(s.user_id)}>
                        Re-evaluate
                      </AdminButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminCard>

      {detailScore ? (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[rgba(244,244,246,0.1)] bg-[#0f0f11] p-6">
            <h3 className="font-semibold text-white">
              Score breakdown · {founderLabel(detailScore)}
            </h3>
            <p className="mt-1 text-sm text-[#a1a1aa]">
              {detailScore.overall_score}/100
              {detailScore.verified_coverage_pct != null
                ? ` · ${detailScore.verified_coverage_pct}% verified coverage`
                : null}
            </p>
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

      {overrideId ? (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[rgba(244,244,246,0.1)] bg-[#0f0f11] p-6">
            <h3 className="font-semibold text-white">Override score</h3>
            <input
              type="number"
              min={0}
              max={100}
              className="mt-4 w-full rounded-lg border border-[rgba(244,244,246,0.12)] bg-[#0a0a0a] px-3 py-2 text-white"
              value={overrideVal}
              onChange={(e) => setOverrideVal(Number(e.target.value))}
            />
            <div className="mt-4 flex gap-2">
              <AdminButton onClick={() => void saveOverride()}>Save</AdminButton>
              <AdminButton variant="ghost" onClick={() => setOverrideId(null)}>
                Cancel
              </AdminButton>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
