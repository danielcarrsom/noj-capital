"use client";

import { useCallback, useEffect, useState } from "react";
import { Line, LineChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Bar, BarChart } from "recharts";
import { AdminCard, AdminError, AdminSkeleton, StatCard, StatGrid } from "@/components/admin/ui";

export function AdminMarketplaceView() {
  const [data, setData] = useState<{
    totalShares: number;
    totalMatches: number;
    statusCounts: { status: string; count: number }[];
    recentShares: Record<string, unknown>[];
    messagesVolume: { date: string; count: number }[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/marketplace");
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

  if (loading) return <AdminSkeleton rows={8} />;
  if (error) return <AdminError message={error} onRetry={() => void load()} />;
  if (!data) return null;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-bold text-[#fafafa]">Marketplace Oversight</h1>
      </header>

      <StatGrid>
        <StatCard label="Recent shares" value={data.totalShares} />
        <StatCard label="Matches" value={data.totalMatches} />
      </StatGrid>

      <div className="grid gap-4 lg:grid-cols-2">
        <AdminCard title="Share status">
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.statusCounts}>
                <XAxis dataKey="status" tick={{ fill: "#71717a", fontSize: 10 }} />
                <YAxis tick={{ fill: "#71717a", fontSize: 10 }} />
                <Tooltip contentStyle={{ background: "#0f0f11", border: "1px solid rgba(244,244,246,0.1)" }} />
                <Bar dataKey="count" fill="#fafafa" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </AdminCard>
        <AdminCard title="Messages volume (30d)">
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.messagesVolume}>
                <XAxis dataKey="date" tick={{ fill: "#71717a", fontSize: 10 }} tickFormatter={(v) => v.slice(5)} />
                <YAxis tick={{ fill: "#71717a", fontSize: 10 }} />
                <Tooltip contentStyle={{ background: "#0f0f11", border: "1px solid rgba(244,244,246,0.1)" }} />
                <Line type="monotone" dataKey="count" stroke="#fafafa" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </AdminCard>
      </div>

      <AdminCard title="Recent shares">
        <ul className="space-y-2 text-sm">
          {data.recentShares.map((s, i) => (
            <li key={i} className="flex justify-between rounded-lg bg-[#0a0a0a] px-3 py-2">
              <span className="font-mono text-xs">{String(s.id).slice(0, 8)}…</span>
              <span className="text-[#a1a1aa]">{String(s.status)}</span>
            </li>
          ))}
        </ul>
      </AdminCard>
    </div>
  );
}
