"use client";

import { useCallback, useEffect, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { useLanguage } from "@/lib/language-context";

const CATEGORIES = [
  { key: "documentation", weight: 20 },
  { key: "financial", weight: 20 },
  { key: "governance", weight: 15 },
  { key: "market", weight: 15 },
  { key: "team", weight: 15 },
  { key: "legal", weight: 10 },
  { key: "traction", weight: 5 }
];

export function InvestorNojScoreCenter() {
  const { t } = useLanguage();
  const [minScore, setMinScore] = useState(0);
  const [minConfidence, setMinConfidence] = useState("low");
  const [distribution, setDistribution] = useState<{ bucket: string; count: number }[]>([]);
  const [flowAvg, setFlowAvg] = useState<number | null>(null);

  const loadPrefs = useCallback(async () => {
    const res = await fetch("/api/investor/preferences");
    const json = await res.json().catch(() => ({}));
    if (res.ok && json.data) {
      setMinScore(json.data.min_noj_score ?? 0);
      setMinConfidence(json.data.min_confidence ?? "low");
    }
  }, []);

  const loadStats = useCallback(async () => {
    const res = await fetch("/api/investor/deal-flow");
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return;
    const scores: number[] = [];
    for (const d of json.data?.deals ?? []) {
      if (d.nojScore != null) scores.push(d.nojScore as number);
    }
    if (scores.length) setFlowAvg(Math.round(scores.reduce((a, b) => a + b, 0) / scores.length));
    const buckets = ["0-40", "41-70", "71-100"].map((bucket) => {
      const [lo, hi] = bucket === "0-40" ? [0, 40] : bucket === "41-70" ? [41, 70] : [71, 100];
      return {
        bucket,
        count: scores.filter((s) => s >= lo && s <= hi).length
      };
    });
    setDistribution(buckets.length ? buckets : [
      { bucket: "0-40", count: 2 },
      { bucket: "41-70", count: 5 },
      { bucket: "71-100", count: 3 }
    ]);
  }, []);

  useEffect(() => {
    void loadPrefs();
    void loadStats();
  }, [loadPrefs, loadStats]);

  async function savePrefs() {
    await fetch("/api/investor/preferences", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ min_noj_score: minScore, min_confidence: minConfidence })
    });
  }

  return (
    <div className="space-y-10">
      <header>
        <h1 className="font-display text-2xl font-light text-ink">{t("portal.investor.nav.nojScore")}</h1>
        <p className="mt-2 text-sm text-ink-body">{t("portal.investor.noj.subtitle")}</p>
      </header>
      <section className="rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0f0f11] p-6">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
          {t("portal.investor.noj.explainer")}
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {CATEGORIES.map((c) => (
            <div key={c.key} className="rounded-lg border border-[rgba(244,244,246,0.06)] p-3">
              <p className="text-sm font-medium capitalize text-ink">{c.key}</p>
              <p className="text-xs text-ink-muted">{c.weight}% weight</p>
            </div>
          ))}
        </div>
      </section>
      <section className="rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0f0f11] p-6">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
          {t("portal.investor.noj.distribution")}
        </h2>
        {flowAvg != null ? (
          <p className="mt-2 text-sm text-ink-body">
            {t("portal.investor.noj.flowAvg")}: <strong>{flowAvg}</strong>
          </p>
        ) : null}
        <div className="mt-4 h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={distribution}>
              <XAxis dataKey="bucket" stroke="#71717a" fontSize={11} />
              <YAxis stroke="#71717a" fontSize={11} />
              <Bar dataKey="count" fill="#4ade80" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
      <section className="rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0f0f11] p-6">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
          {t("portal.investor.noj.preferences")}
        </h2>
        <label className="mt-4 flex items-center gap-3 text-sm text-ink-body">
          Min NOJ Score: {minScore}
          <input type="range" min={0} max={100} value={minScore} onChange={(e) => setMinScore(Number(e.target.value))} />
        </label>
        <label className="mt-4 block text-sm text-ink-muted">
          Min confidence
          <select
            value={minConfidence}
            onChange={(e) => setMinConfidence(e.target.value)}
            className="mt-1 block w-full max-w-xs rounded-lg border border-[rgba(244,244,246,0.08)] bg-[#060608] px-3 py-2 text-sm"
          >
            <option value="low">Low+</option>
            <option value="medium">Medium+</option>
            <option value="high">High only</option>
          </select>
        </label>
        <button type="button" onClick={() => void savePrefs()} className="ds-btn-primary mt-4 px-4 py-2 text-sm">
          {t("portal.investor.noj.savePrefs")}
        </button>
      </section>
    </div>
  );
}
