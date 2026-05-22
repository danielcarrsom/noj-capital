"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Pie,
  PieChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Bar,
  BarChart,
  XAxis,
  YAxis,
  Legend
} from "recharts";
import { AdminCard, AdminError, AdminSkeleton, StatCard, StatGrid } from "@/components/admin/ui";
import { PIE_CHART_MARGIN, roleChartColor } from "@/lib/admin/chart-colors";

export function AdminAnalyticsView() {
  const [data, setData] = useState<{
    dau: number;
    wau: number;
    rolePie: { name: string; value: number }[];
    featureUsage: { name: string; value: number }[];
    funnel: { stage: string; count: number }[];
    geoTable: { country: string; users: number }[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/platform-analytics");
      const json = (await res.json().catch(() => ({}))) as {
        data?: {
          dau: number;
          wau: number;
          rolePie: { name: string; value: number }[];
          featureUsage: { name: string; value: number }[];
          funnel: { stage: string; count: number }[];
          geoTable: { country: string; users: number }[];
        };
        error?: string;
      };
      if (!res.ok) throw new Error(json.error ?? "Failed to load analytics");
      if (!json.data) throw new Error("Invalid analytics response");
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
        <h1 className="font-display text-2xl font-bold text-[#fafafa]">Platform Analytics</h1>
      </header>

      <StatGrid>
        <StatCard label="DAU (proxy)" value={data.dau} sub="Profiles created in last 24h" />
        <StatCard label="WAU (proxy)" value={data.wau} sub="Profiles created in last 7d" />
      </StatGrid>

      <div className="grid gap-4 lg:grid-cols-2">
        <AdminCard title="Users by role">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart margin={PIE_CHART_MARGIN}>
                <Pie
                  data={data.rolePie}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={40}
                  outerRadius={70}
                >
                  {data.rolePie.map((entry) => (
                    <Cell key={entry.name} fill={roleChartColor(entry.name)} />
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
        <AdminCard title="Feature usage (30d)">
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.featureUsage}>
                <XAxis dataKey="name" tick={{ fill: "#71717a", fontSize: 9 }} />
                <YAxis tick={{ fill: "#71717a", fontSize: 10 }} />
                <Tooltip contentStyle={{ background: "#0f0f11", border: "1px solid rgba(244,244,246,0.1)" }} />
                <Bar dataKey="value" fill="#fafafa" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </AdminCard>
      </div>

      <AdminCard title="Conversion funnel">
        <ul className="space-y-2">
          {data.funnel.map((f) => (
            <li key={f.stage} className="flex justify-between text-sm">
              <span>{f.stage}</span>
              <span className="font-semibold">{f.count}</span>
            </li>
          ))}
        </ul>
      </AdminCard>

      <AdminCard title="Geography">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[11px] uppercase text-[#71717a]">
              <th className="pb-2">Region</th>
              <th className="pb-2">Users</th>
            </tr>
          </thead>
          <tbody>
            {data.geoTable.map((g) => (
              <tr key={g.country} className="border-t border-[rgba(244,244,246,0.06)]">
                <td className="py-2">{g.country}</td>
                <td className="py-2">{g.users}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </AdminCard>
    </div>
  );
}
