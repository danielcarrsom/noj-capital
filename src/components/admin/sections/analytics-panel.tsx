"use client";

import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts";
import { useAdminApi } from "@/hooks/use-admin-api";
import { AdminCard, AdminError, AdminSkeleton, StatCard, StatGrid } from "@/components/admin/ui";

const ROLE_FILLS: Record<string, string> = {
  admin: "#f59e0b",
  founder: "#4ade80",
  investor: "#3b82f6",
  user: "#8b5cf6"
};

function roleFill(name: string, index: number) {
  return ROLE_FILLS[name.toLowerCase()] ?? "#71717a";
}

type AnalyticsData = {
  dau: number;
  wau: number;
  featureUsage: { name: string; value: number }[];
  funnel: { stage: string; count: number }[];
  geoTable: { country: string; users: number }[];
  rolePie: { name: string; value: number }[];
};

export function AnalyticsPanel() {
  const { data, error, loading, reload } = useAdminApi<AnalyticsData>("/api/admin/platform-analytics");
  if (loading) return <AdminSkeleton rows={6} />;
  if (error) return <AdminError message={error} onRetry={reload} />;
  if (!data) return null;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#fafafa]">Platform Analytics</h1>
      <StatGrid>
        <StatCard label="DAU (proxy)" value={data.dau} sub="New profiles last 24h" />
        <StatCard label="WAU (proxy)" value={data.wau} sub="New profiles last 7d" />
      </StatGrid>
      <div className="grid gap-4 lg:grid-cols-2">
        <AdminCard title="Conversion funnel">
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.funnel} layout="vertical">
                <XAxis type="number" tick={{ fill: "#71717a", fontSize: 10 }} />
                <YAxis dataKey="stage" type="category" width={100} tick={{ fill: "#71717a", fontSize: 10 }} />
                <Tooltip contentStyle={{ background: "#0f0f11", border: "1px solid #262626" }} />
                <Bar dataKey="count" fill="#fafafa" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </AdminCard>
        <AdminCard title="Users by role">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart margin={{ bottom: 24 }}>
                <Pie
                  data={data.rolePie}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={70}
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {data.rolePie.map((entry, i) => (
                    <Cell key={entry.name} fill={roleFill(entry.name, i)} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: "#0f0f11", border: "1px solid #262626" }}
                  formatter={(value, name) => [value, String(name)]}
                  labelFormatter={(label) => `Role: ${label}`}
                />
                <Legend verticalAlign="bottom" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </AdminCard>
      </div>
      <AdminCard title="Feature usage (30d)">
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.featureUsage}>
              <XAxis dataKey="name" tick={{ fill: "#71717a", fontSize: 9 }} />
              <YAxis tick={{ fill: "#71717a", fontSize: 10 }} />
              <Bar dataKey="value" fill="#a1a1aa" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </AdminCard>
      <AdminCard title="Geography">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[11px] uppercase text-[#71717a]">
              <th className="py-2">Country</th>
              <th>Users</th>
            </tr>
          </thead>
          <tbody>
            {data.geoTable.map((g) => (
              <tr key={g.country} className="border-t border-[rgba(244,244,246,0.06)]">
                <td className="py-2 text-[#d4d4d8]">{g.country}</td>
                <td>{g.users}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </AdminCard>
    </div>
  );
}
