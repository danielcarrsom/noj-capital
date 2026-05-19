"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { DealCard, type DealCardData } from "@/components/investor/deal-card";
import { DealCardSkeleton } from "@/components/investor/portal-skeletons";
import { useLanguage } from "@/lib/language-context";

type ApiDeal = {
  id: string;
  kind: "match" | "share";
  founderId: string;
  packageId: string | null;
  matchScore: number;
  status: string;
  nojScore: number | null;
  confidence: "high" | "medium" | "low" | null;
  matchReasons: string[];
  coInvestCount: number;
  saved: boolean;
  founder?: Record<string, unknown>;
};

type DealFlowPayload = {
  access: "full" | "read_only";
  deals: ApiDeal[];
};

export function InvestorDealFlow() {
  const { t } = useLanguage();
  const [data, setData] = useState<DealFlowPayload | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [preview, setPreview] = useState<unknown>(null);
  const [industry, setIndustry] = useState("");
  const [stage, setStage] = useState("");
  const [minNoj, setMinNoj] = useState(0);
  const [sort, setSort] = useState("match");

  const load = useCallback(async () => {
    setErr(null);
    const res = await fetch("/api/investor/deal-flow");
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setErr(json.error ?? "Could not load deal flow");
      return;
    }
    setData(json.data);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const readOnly = data?.access === "read_only";

  const cards: DealCardData[] = useMemo(() => {
    if (!data?.deals) return [];
    let list = data.deals.map((d) => {
      const f = d.founder ?? {};
      return {
        id: d.id,
        kind: d.kind,
        founderId: d.founderId,
        packageId: d.packageId,
        companyName: String(f.company_name ?? "Founder"),
        industry: (f.industry as string) ?? null,
        stage: (f.current_stage as string) ?? null,
        region: (f.operation_region as string) ?? null,
        description: (f.business_description as string) ?? null,
        nojScore: d.nojScore,
        confidence: d.confidence,
        capitalSeeking: f.capital_seeking != null ? Number(f.capital_seeking) : null,
        revenue: f.annual_revenue != null ? Number(f.annual_revenue) : null,
        teamSize: f.employee_count != null ? Number(f.employee_count) : null,
        yearFounded: f.year_founded != null ? Number(f.year_founded) : null,
        matchPct: d.matchScore,
        matchReasons: d.matchReasons,
        coInvestCount: d.coInvestCount,
        status: d.status,
        readOnly: !!readOnly
      };
    });
    if (industry) list = list.filter((c) => c.industry === industry);
    if (stage) list = list.filter((c) => c.stage === stage);
    if (minNoj > 0) list = list.filter((c) => (c.nojScore ?? 0) >= minNoj);
    if (sort === "noj") list.sort((a, b) => (b.nojScore ?? 0) - (a.nojScore ?? 0));
    else if (sort === "capital")
      list.sort((a, b) => (b.capitalSeeking ?? 0) - (a.capitalSeeking ?? 0));
    else list.sort((a, b) => b.matchPct - a.matchPct);
    return list;
  }, [data, industry, stage, minNoj, sort, readOnly]);

  async function patchItem(deal: DealCardData, status: "interested" | "declined") {
    if (readOnly) return;
    setBusy(deal.id + status);
    const url =
      deal.kind === "match"
        ? `/api/marketplace/matches/${deal.id}`
        : `/api/investor/shares/${deal.id}`;
    await fetch(url, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
    setBusy(null);
    await load();
  }

  async function saveFounder(deal: DealCardData) {
    if (readOnly) return;
    setBusy("save" + deal.founderId);
    await fetch("/api/investor/saved-companies", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ founder_id: deal.founderId })
    });
    setBusy(null);
  }

  async function openPreview(packageId: string) {
    if (readOnly) {
      setPreview({ upgrade: true });
      return;
    }
    setBusy("pv" + packageId);
    const res = await fetch(`/api/investor/packages/${packageId}/overview`);
    const json = await res.json().catch(() => ({}));
    setBusy(null);
    if (res.ok) setPreview(json.data);
    else setPreview({ error: json.error });
  }

  if (!data) {
    return (
      <div className="space-y-4">
        <DealCardSkeleton />
        <DealCardSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-2xl font-light tracking-tight text-ink">
          {t("portal.investor.nav.dealFlow")}
        </h1>
        <p className="mt-2 text-sm text-ink-body">{t("portal.investor.deal.subtitle")}</p>
      </header>

      {readOnly ? (
        <div className="rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0f0f11] p-4 text-sm text-ink-body">
          {t("portal.investor.deal.readOnly")}{" "}
          <Link href="/pricing" className="font-semibold text-ink-primary underline">
            Investor Pro
          </Link>
        </div>
      ) : null}

      <div className="flex flex-wrap gap-3 rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0f0f11] p-4">
        <select value={industry} onChange={(e) => setIndustry(e.target.value)} className="ds-input-select py-2 text-sm">
          <option value="">{t("portal.investor.filter.industry")}</option>
          {[...new Set(cards.map((c) => c.industry).filter(Boolean))].map((i) => (
            <option key={i} value={i!}>
              {i}
            </option>
          ))}
        </select>
        <select value={stage} onChange={(e) => setStage(e.target.value)} className="ds-input-select py-2 text-sm">
          <option value="">{t("portal.investor.filter.stage")}</option>
          {[...new Set(cards.map((c) => c.stage).filter(Boolean))].map((s) => (
            <option key={s} value={s!}>
              {String(s).replaceAll("_", " ")}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm text-ink-muted">
          {t("portal.investor.filter.minNoj")}: {minNoj}
          <input
            type="range"
            min={0}
            max={100}
            value={minNoj}
            onChange={(e) => setMinNoj(Number(e.target.value))}
            className="w-32"
          />
        </label>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="ds-input-select py-2 text-sm">
          <option value="match">{t("portal.investor.filter.sortMatch")}</option>
          <option value="noj">{t("portal.investor.filter.sortNoj")}</option>
          <option value="capital">{t("portal.investor.filter.sortCapital")}</option>
        </select>
      </div>

      {err ? <p className="text-sm text-semantic-error">{err}</p> : null}

      {cards.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[rgba(244,244,246,0.12)] p-10 text-center text-sm text-ink-muted">
          {t("portal.investor.deal.empty")}
        </p>
      ) : (
        <div className="space-y-4">
          {cards.map((deal) => (
            <DealCard
              key={deal.kind + deal.id}
              deal={deal}
              busy={busy !== null}
              onAccept={() => void patchItem(deal, "interested")}
              onPass={() => void patchItem(deal, "declined")}
              onSave={() => void saveFounder(deal)}
              onPreview={deal.packageId ? () => void openPreview(deal.packageId!) : undefined}
            />
          ))}
        </div>
      )}

      {preview ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-4 md:items-center">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-auto rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0f0f11] p-6">
            <button type="button" onClick={() => setPreview(null)} className="text-sm text-ink-muted">
              Close
            </button>
            <pre className="ds-pre mt-4 max-h-[60vh] overflow-y-auto text-xs">{JSON.stringify(preview, null, 2)}</pre>
          </div>
        </div>
      ) : null}
    </div>
  );
}