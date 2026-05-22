"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { useAdminApi } from "@/hooks/use-admin-api";
import { AdminCard, AdminError, AdminSkeleton, StatCard, StatGrid } from "@/components/admin/ui";
import { formatCents } from "@/lib/admin/format";

const COLORS = ["#fafafa", "#a1a1aa", "#71717a", "#52525b"];

type FinancialData = {
  mrrCents: number;
  arrCents: number;
  completedCount: number;
  newSubs30d: number;
  revenueChart: { month: string; revenue: number }[];
  planBreakdown: { name: string; value: number }[];
  payments: { id: string; plan_tier: string; amount_cents: number; status: string; created_at: string }[];
  stripeDashboardUrl: string;
};

export function FinancialPanel() {
  const { data, error, loading, reload } = useAdminApi<FinancialData>("/api/admin/financial");
  if (loading) return <AdminSkeleton rows={6} />;
  if (error) return <AdminError message={error} onRetry={reload} />;
  if (!data) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-[#fafafa]">Financial Dashboard</h1>
        <a
          href={data.stripeDashboardUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-[#a1a1aa] underline hover:text-white"
        >
          Open Stripe Dashboard →
        </a>
      </div>
      <StatGrid>
        <StatCard label="MRR" value={formatCents(data.mrrCents)} />
        <StatCard label="ARR" value={formatCents(data.arrCents)} />
        <StatCard label="Completed payments" value={data.completedCount} />
        <StatCard label="New subs (30d)" value={data.newSubs30d} />
      </StatGrid>
      <div className="grid gap-4 lg:grid-cols-2">
        <AdminCard title="Revenue by month">
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.revenueChart}>
                <XAxis dataKey="month" tick={{ fill: "#71717a", fontSize: 10 }} />
                <YAxis tick={{ fill: "#71717a", fontSize: 10 }} />
                <Tooltip contentStyle={{ background: "#0f0f11", border: "1px solid #262626" }} />
                <Bar dataKey="revenue" fill="#fafafa" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </AdminCard>
        <AdminCard title="Revenue by plan">
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.planBreakdown} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70}>
                  {data.planBreakdown.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "#0f0f11", border: "1px solid #262626" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </AdminCard>
      </div>
      <AdminCard title="Payments">
        <div className="max-h-80 overflow-y-auto text-sm">
          {data.payments.map((p) => (
            <div key={p.id} className="flex justify-between border-b border-[rgba(244,244,246,0.06)] py-2">
              <span>
                {p.plan_tier} · {p.status}
              </span>
              <span>{formatCents(p.amount_cents)}</span>
            </div>
          ))}
        </div>
      </AdminCard>
    </div>
  );
}
