"use client";

import { useCallback, useEffect, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { useLanguage } from "@/lib/language-context";

type Entry = {
  id: string;
  company_name: string;
  investment_amount: number | null;
  status: string;
  equity_pct: number | null;
  notes: string | null;
};

const COLORS = ["#4ade80", "#f59e0b", "#ef4444", "#38bdf8"];

export function InvestorPortfolioView() {
  const { t } = useLanguage();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [form, setForm] = useState({ company_name: "", investment_amount: "", status: "active" });

  const load = useCallback(async () => {
    const res = await fetch("/api/investor/portfolio");
    const json = await res.json().catch(() => ({}));
    if (res.ok) setEntries(json.data ?? []);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const totalInvested = entries.reduce((s, e) => s + Number(e.investment_amount ?? 0), 0);
  const active = entries.filter((e) => e.status === "active").length;
  const byStage = [{ name: "Active", value: active }, { name: "Other", value: entries.length - active }];

  async function addEntry() {
    if (!form.company_name.trim()) return;
    await fetch("/api/investor/portfolio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        company_name: form.company_name,
        investment_amount: form.investment_amount ? Number(form.investment_amount) : null,
        status: form.status
      })
    });
    setForm({ company_name: "", investment_amount: "", status: "active" });
    await load();
  }

  async function remove(id: string) {
    await fetch(`/api/investor/portfolio/${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-2xl font-light text-ink">{t("portal.investor.nav.portfolio")}</h1>
      </header>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0f0f11] p-4">
          <p className="text-xs uppercase text-ink-muted">{t("portal.investor.portfolio.total")}</p>
          <p className="mt-1 text-2xl font-semibold text-ink">${totalInvested.toLocaleString()}</p>
        </div>
        <div className="rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0f0f11] p-4">
          <p className="text-xs uppercase text-ink-muted">{t("portal.investor.portfolio.active")}</p>
          <p className="mt-1 text-2xl font-semibold text-ink">{active}</p>
        </div>
        <div className="h-32 rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0f0f11] p-2">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={byStage} dataKey="value" nameKey="name" innerRadius={20} outerRadius={40}>
                {byStage.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <input
          placeholder={t("portal.investor.portfolio.company")}
          value={form.company_name}
          onChange={(e) => setForm((f) => ({ ...f, company_name: e.target.value }))}
          className="rounded-lg border border-[rgba(244,244,246,0.08)] bg-[#060608] px-3 py-2 text-sm"
        />
        <input
          placeholder="Amount"
          value={form.investment_amount}
          onChange={(e) => setForm((f) => ({ ...f, investment_amount: e.target.value }))}
          className="w-28 rounded-lg border border-[rgba(244,244,246,0.08)] bg-[#060608] px-3 py-2 text-sm"
        />
        <button type="button" onClick={() => void addEntry()} className="ds-btn-primary px-4 py-2 text-sm">
          {t("portal.investor.portfolio.add")}
        </button>
      </div>
      <ul className="space-y-3">
        {entries.map((e) => (
          <li
            key={e.id}
            className="flex items-center justify-between rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0f0f11] p-4"
          >
            <div>
              <p className="font-medium text-ink">{e.company_name}</p>
              <p className="text-xs text-ink-muted">
                {e.status} · ${Number(e.investment_amount ?? 0).toLocaleString()}
              </p>
            </div>
            <button type="button" onClick={() => void remove(e.id)} className="text-xs text-semantic-error">
              Remove
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
