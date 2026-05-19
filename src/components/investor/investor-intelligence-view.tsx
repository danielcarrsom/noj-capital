"use client";

import { useCallback, useEffect, useState } from "react";
import { useLanguage } from "@/lib/language-context";

export function InvestorIntelligenceView() {
  const { t } = useLanguage();
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [generatedAt, setGeneratedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async (refresh = false) => {
    setLoading(true);
    const res = await fetch("/api/ai/market-intelligence", { method: refresh ? "POST" : "POST" });
    const json = await res.json().catch(() => ({}));
    setLoading(false);
    if (res.ok) {
      setData(json.data ?? {});
      setGeneratedAt(json.generatedAt ?? null);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const activity = data?.latamActivity as Record<string, unknown> | undefined;
  const trends = (data?.industryTrends as string[]) ?? [];
  const benchmarks = (data?.valuationBenchmarks as Array<Record<string, string>>) ?? [];
  const heat = (data?.sectorHeatMap as Array<{ sector: string; heat: string }>) ?? [];

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-light text-ink">{t("portal.investor.nav.intelligence")}</h1>
          <p className="mt-2 text-sm text-ink-body">{t("portal.investor.intelligence.subtitle")}</p>
        </div>
        <button
          type="button"
          disabled={loading}
          onClick={() => void load(true)}
          className="ds-btn-outline px-4 py-2 text-sm"
        >
          {loading ? "…" : t("portal.investor.intelligence.refresh")}
        </button>
      </header>
      {generatedAt ? (
        <p className="text-xs text-ink-muted">
          {t("portal.investor.intelligence.updated")}: {new Date(generatedAt).toLocaleString()}
        </p>
      ) : null}
      <section className="rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0f0f11] p-6">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">LATAM deal activity</h2>
        <p className="mt-3 text-ink-body">
          {String(activity?.newStartupsCount ?? "—")} new verified startups in your focus areas this month.
        </p>
      </section>
      <section className="rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0f0f11] p-6">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Industry trends</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-ink-body">
          {trends.map((tr) => (
            <li key={tr}>{tr}</li>
          ))}
        </ul>
      </section>
      <section className="rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0f0f11] p-6">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Valuation benchmarks</h2>
        <table className="mt-4 w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-ink-muted">
              <th className="pb-2">Stage</th>
              <th className="pb-2">Median</th>
              <th className="pb-2">Range</th>
            </tr>
          </thead>
          <tbody>
            {benchmarks.map((b) => (
              <tr key={String(b.stage)} className="border-t border-[rgba(244,244,246,0.06)]">
                <td className="py-2 text-ink">{b.stage}</td>
                <td className="py-2 text-ink-body">{b.median}</td>
                <td className="py-2 text-ink-muted">{b.range}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0f0f11] p-6">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Sector heat map</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {heat.map((h) => (
            <span
              key={h.sector}
              className={`rounded-lg px-3 py-2 text-xs font-medium ${
                h.heat === "hot"
                  ? "bg-red-500/20 text-red-300"
                  : h.heat === "warm"
                    ? "bg-amber-500/20 text-amber-300"
                    : "bg-sky-500/20 text-sky-300"
              }`}
            >
              {h.sector}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
