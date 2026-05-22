"use client";

import { useCallback, useEffect, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import {
  AdminCard,
  AdminError,
  AdminSkeleton,
  StatCard,
  StatGrid
} from "@/components/admin/ui";
import { formatCents, formatDate } from "@/lib/admin/format";

export function AdminFinancialView() {
  const [data, setData] = useState<{
    mrrCents: number;
    arrCents: number;
    completedCount: number;
    revenueChart: { month: string; revenue: number }[];
    payments: Record<string, unknown>[];
    stripeDashboardUrl: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/financial");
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
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#fafafa]">Financial Dashboard</h1>
        </div>
        <a
          href={data.stripeDashboardUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-[#a1a1aa] underline hover:text-white"
        >
          Open Stripe Dashboard →
        </a>
      </header>

      <StatGrid>
        <StatCard label="MRR" value={formatCents(data.mrrCents)} />
        <StatCard label="ARR" value={formatCents(data.arrCents)} />
        <StatCard label="Completed payments" value={data.completedCount} />
        <StatCard label="Transactions listed" value={data.payments.length} />
      </StatGrid>

      <AdminCard title="Revenue by month">
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.revenueChart}>
              <XAxis dataKey="month" tick={{ fill: "#71717a", fontSize: 10 }} />
              <YAxis tick={{ fill: "#71717a", fontSize: 10 }} />
              <Tooltip contentStyle={{ background: "#0f0f11", border: "1px solid rgba(244,244,246,0.1)" }} />
              <Bar dataKey="revenue" fill="#fafafa" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </AdminCard>

      <AdminCard title="Payments">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase text-[#71717a]">
                <th className="pb-2">Plan</th>
                <th className="pb-2">Amount</th>
                <th className="pb-2">Status</th>
                <th className="pb-2">Date</th>
              </tr>
            </thead>
            <tbody>
              {data.payments.slice(0, 40).map((p, i) => (
                <tr key={i} className="border-t border-[rgba(244,244,246,0.06)]">
                  <td className="py-2">{String(p.plan_tier ?? "—")}</td>
                  <td className="py-2">{formatCents(Number(p.amount_cents ?? 0))}</td>
                  <td className="py-2">{String(p.status)}</td>
                  <td className="py-2 text-[#a1a1aa]">{formatDate(String(p.created_at))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminCard>
    </div>
  );
}
