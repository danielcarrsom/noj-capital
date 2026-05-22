"use client";

import { useCallback, useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";
import {
  AdminCard,
  AdminError,
  AdminSkeleton,
  StatCard,
  StatGrid
} from "@/components/admin/ui";
import { formatCents } from "@/lib/admin/format";
import { PIE_CHART_MARGIN, planChartColor } from "@/lib/admin/chart-colors";

type OverviewData = {
  stats: {
    totalUsers: number;
    activeSubs: number;
    pendingReviews: number;
    mrrCents: number;
    signupsToday: number;
    scoresMonth: number;
    messagesMonth: number;
    sharesMonth: number;
  };
  userGrowth30d: { date: string; count: number }[];
  subscriptionPie: { name: string; value: number }[];
  activity: { type: string; at: string; label: string; id: string }[];
};

export function AdminOverviewView() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/overview");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to load");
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

  const s = data.stats;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-bold text-[#fafafa]">Overview</h1>
        <p className="mt-1 text-sm text-[#a1a1aa]">Platform snapshot and recent activity</p>
      </header>

      <StatGrid>
        <StatCard label="Total users" value={s.totalUsers} />
        <StatCard label="Active subscriptions" value={s.activeSubs} />
        <StatCard label="Pending reviews" value={s.pendingReviews} />
        <StatCard label="MRR" value={formatCents(s.mrrCents)} />
      </StatGrid>

      <StatGrid>
        <StatCard label="Signups today" value={s.signupsToday} />
        <StatCard label="NOJ scores (month)" value={s.scoresMonth} />
        <StatCard label="Messages (month)" value={s.messagesMonth} />
        <StatCard label="Package shares (month)" value={s.sharesMonth} />
      </StatGrid>

      <div className="grid gap-4 lg:grid-cols-2">
        <AdminCard title="User growth (30d)">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.userGrowth30d}>
                <XAxis dataKey="date" tick={{ fill: "#71717a", fontSize: 10 }} tickFormatter={(v) => v.slice(5)} />
                <YAxis tick={{ fill: "#71717a", fontSize: 10 }} allowDecimals={false} />
                <Tooltip contentStyle={{ background: "#0f0f11", border: "1px solid rgba(244,244,246,0.1)" }} />
                <Line type="monotone" dataKey="count" stroke="#fafafa" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </AdminCard>

        <AdminCard title="Subscriptions by plan">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart margin={PIE_CHART_MARGIN}>
                <Pie data={data.subscriptionPie} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80}>
                  {data.subscriptionPie.map((entry) => (
                    <Cell key={entry.name} fill={planChartColor(entry.name)} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: "#0f0f11", border: "1px solid rgba(244,244,246,0.1)" }}
                  formatter={(value, name) => [value, String(name)]}
                />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </AdminCard>
      </div>

      <AdminCard title="Recent activity">
        <ul className="divide-y divide-[rgba(244,244,246,0.06)]">
          {data.activity.map((a) => (
            <li key={a.id} className="flex justify-between gap-4 py-3 text-sm">
              <span className="text-[#fafafa]">{a.label}</span>
              <span className="shrink-0 text-xs text-[#71717a]">
                {new Date(a.at).toLocaleString()}
              </span>
            </li>
          ))}
        </ul>
      </AdminCard>
    </div>
  );
}
