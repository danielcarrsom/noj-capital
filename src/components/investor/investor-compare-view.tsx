"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { NojScoreGauge } from "@/components/investor/noj-score-gauge";
import { useLanguage } from "@/lib/language-context";

type Company = {
  id: string;
  companyName: string;
  industry: string | null;
  stage: string | null;
  region: string | null;
  nojScore: number | null;
  capitalSeeking: number | null;
  matchPct: number;
};

export function InvestorCompareView() {
  const { t } = useLanguage();
  const [pool, setPool] = useState<Company[]>([]);
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    void (async () => {
      const res = await fetch("/api/investor/deal-flow");
      const json = await res.json().catch(() => ({}));
      if (!res.ok) return;
      const deals = (json.data?.deals ?? []) as Array<Record<string, unknown>>;
      setPool(
        deals.map((d) => {
          const f = (d.founder ?? {}) as Record<string, unknown>;
          return {
            id: d.founderId as string,
            companyName: String(f.company_name ?? "Founder"),
            industry: (f.industry as string) ?? null,
            stage: (f.current_stage as string) ?? null,
            region: (f.operation_region as string) ?? null,
            nojScore: d.nojScore as number | null,
            capitalSeeking: f.capital_seeking != null ? Number(f.capital_seeking) : null,
            matchPct: d.matchScore as number
          };
        })
      );
    })();
  }, []);

  const companies = selected.map((id) => pool.find((c) => c.id === id)).filter(Boolean) as Company[];

  function toggle(id: string) {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  }

  function exportPdfStub() {
    alert(t("portal.investor.compare.exportStub"));
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-light text-ink">{t("portal.investor.nav.compare")}</h1>
          <p className="mt-2 text-sm text-ink-body">{t("portal.investor.compare.subtitle")}</p>
        </div>
        <button type="button" onClick={exportPdfStub} className="ds-btn-outline px-4 py-2 text-sm">
          {t("portal.investor.compare.export")}
        </button>
      </header>
      <div className="flex flex-wrap gap-2">
        {pool.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => toggle(c.id)}
            className={
              selected.includes(c.id)
                ? "rounded-full border border-ink-primary bg-[rgba(244,244,246,0.1)] px-3 py-1 text-sm text-ink-primary"
                : "rounded-full border border-[rgba(244,244,246,0.08)] px-3 py-1 text-sm text-ink-muted"
            }
          >
            {c.companyName}
          </button>
        ))}
      </div>
      {companies.length > 0 ? (
        <div className="overflow-x-auto rounded-2xl border border-[rgba(244,244,246,0.08)]">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-[rgba(244,244,246,0.08)] text-left text-xs uppercase text-ink-muted">
                <th className="p-4">Metric</th>
                {companies.map((c) => (
                  <th key={c.id} className="p-4">
                    {c.companyName}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-ink-body">
              {(
                [
                  ["NOJ Score", (c: Company) => <NojScoreGauge score={c.nojScore} size="sm" showLabel={false} />],
                  ["Industry", (c: Company) => c.industry ?? "—"],
                  ["Stage", (c: Company) => String(c.stage ?? "—").replaceAll("_", " ")],
                  ["Region", (c: Company) => c.region ?? "—"],
                  [
                    "Capital",
                    (c: Company) => (c.capitalSeeking != null ? `$${c.capitalSeeking.toLocaleString()}` : "—")
                  ],
                  ["Match %", (c: Company) => `${c.matchPct}%`]
                ] as [string, (c: Company) => ReactNode][]
              ).map(([label, render]) => (
                <tr key={String(label)} className="border-b border-[rgba(244,244,246,0.06)]">
                  <td className="p-4 font-medium text-ink-muted">{label}</td>
                  {companies.map((c) => (
                    <td key={c.id} className="p-4">
                      {typeof render === "function" ? render(c) : render}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-sm text-ink-muted">{t("portal.investor.compare.pick")}</p>
      )}
    </div>
  );
}
