"use client";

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
import { useAdminApi } from "@/hooks/use-admin-api";
import { AdminCard, AdminError, AdminSkeleton, StatCard, StatGrid } from "@/components/admin/ui";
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

export function OverviewPanel() {
  const { data, error, loading, reload } = useAdminApi<OverviewData>("/api/admin/overview");

  if (loading) return <AdminSkeleton rows={8} />;
  if (error) return <AdminError message={error} onRetry={reload} />;
  if (!data) return null;

  const s = data.stats;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#fafafa]">Overview</h1>
        <p className="mt-1 text-sm text-[#a1a1aa]">Platform health at a glance</p>
      </div>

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
                <Tooltip contentStyle={{ background: "#0f0f11", border: "1px solid #262626" }} />
                <Line type="monotone" dataKey="count" stroke="#fafafa" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </AdminCard>

        <AdminCard title="Plans distribution">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart margin={PIE_CHART_MARGIN}>
                <Pie data={data.subscriptionPie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80}>
                  {data.subscriptionPie.map((entry) => (
                    <Cell key={entry.name} fill={planChartColor(entry.name)} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: "#0f0f11", border: "1px solid #262626" }}
                  formatter={(value, name) => [value, String(name)]}
                />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </AdminCard>
      </div>

      <AdminCard title="Recent activity">
        <ul className="space-y-2 text-sm">
          {data.activity.map((a) => (
            <li key={`${a.type}-${a.id}`} className="flex justify-between gap-4 border-b border-[rgba(244,244,246,0.06)] py-2">
              <span className="text-[#d4d4d8]">{a.label}</span>
              <span className="shrink-0 text-xs text-[#71717a]">{new Date(a.at).toLocaleString()}</span>
            </li>
          ))}
          {!data.activity.length ? (
            <li className="text-[#71717a]">No recent activity</li>
          ) : null}
        </ul>
      </AdminCard>
    </div>
  );
}
