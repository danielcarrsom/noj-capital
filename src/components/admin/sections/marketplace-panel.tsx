"use client";

import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useAdminApi } from "@/hooks/use-admin-api";
import { AdminCard, AdminError, AdminSkeleton, StatCard, StatGrid } from "@/components/admin/ui";

type MarketplaceData = {
  stats: { totalShares: number; totalMatches: number; interested: number; viewed: number };
  recentShares: { id: string; status: string; created_at: string; package_id: string }[];
  shareStatusChart: { name: string; value: number }[];
  messageVolume: { date: string; count: number }[];
};

export function MarketplacePanel() {
  const { data, error, loading, reload } = useAdminApi<MarketplaceData>("/api/admin/marketplace");
  if (loading) return <AdminSkeleton rows={6} />;
  if (error) return <AdminError message={error} onRetry={reload} />;
  if (!data) return null;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#fafafa]">Marketplace Oversight</h1>
      <StatGrid>
        <StatCard label="Shares" value={data.stats.totalShares} />
        <StatCard label="Matches" value={data.stats.totalMatches} />
        <StatCard label="Interested" value={data.stats.interested} />
        <StatCard label="Viewed" value={data.stats.viewed} />
      </StatGrid>
      <div className="grid gap-4 lg:grid-cols-2">
        <AdminCard title="Share status">
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.shareStatusChart}>
                <XAxis dataKey="name" tick={{ fill: "#71717a", fontSize: 10 }} />
                <YAxis tick={{ fill: "#71717a", fontSize: 10 }} />
                <Tooltip contentStyle={{ background: "#0f0f11", border: "1px solid #262626" }} />
                <Bar dataKey="value" fill="#fafafa" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </AdminCard>
        <AdminCard title="Message volume (30d)">
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.messageVolume}>
                <XAxis dataKey="date" tick={{ fill: "#71717a", fontSize: 10 }} tickFormatter={(v) => v.slice(5)} />
                <YAxis tick={{ fill: "#71717a", fontSize: 10 }} />
                <Tooltip contentStyle={{ background: "#0f0f11", border: "1px solid #262626" }} />
                <Line type="monotone" dataKey="count" stroke="#fafafa" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </AdminCard>
      </div>
      <AdminCard title="Recent shares">
        <div className="space-y-2 text-sm">
          {data.recentShares.map((s) => (
            <div key={s.id} className="flex justify-between border-b border-[rgba(244,244,246,0.06)] py-2">
              <span>
                {s.status} · {s.package_id.slice(0, 8)}
              </span>
              <span className="text-[#71717a]">{new Date(s.created_at).toLocaleDateString()}</span>
            </div>
          ))}
        </div>
      </AdminCard>
    </div>
  );
}
