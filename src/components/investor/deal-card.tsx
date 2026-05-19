"use client";

import { useState } from "react";
import Link from "next/link";
import { clsx } from "clsx";
import { NojScoreGauge } from "@/components/investor/noj-score-gauge";
import { useLanguage } from "@/lib/language-context";

export type DealCardData = {
  id: string;
  kind: "match" | "share";
  founderId: string;
  packageId: string | null;
  companyName: string;
  industry: string | null;
  stage: string | null;
  region: string | null;
  description: string | null;
  nojScore: number | null;
  confidence: "high" | "medium" | "low" | null;
  capitalSeeking: number | null;
  revenue: number | null;
  teamSize: number | null;
  yearFounded: number | null;
  matchPct: number;
  matchReasons: string[];
  coInvestCount: number;
  status: string;
  readOnly: boolean;
};

function confidenceBadge(c: DealCardData["confidence"]) {
  if (!c) return null;
  const map = {
    high: "bg-semantic-success/15 text-semantic-success",
    medium: "bg-amber-500/15 text-amber-400",
    low: "bg-ink-muted/20 text-ink-muted"
  };
  return (
    <span className={clsx("rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase", map[c])}>
      {c}
    </span>
  );
}

export function DealCard({
  deal,
  busy,
  onAccept,
  onPass,
  onSave,
  onPreview
}: {
  deal: DealCardData;
  busy: boolean;
  onAccept: () => void;
  onPass: () => void;
  onSave: () => void;
  onPreview?: () => void;
}) {
  const { t } = useLanguage();
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <article className="group rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0f0f11] p-5 transition hover:-translate-y-px hover:border-[rgba(244,244,246,0.14)]">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-semibold text-ink">{deal.companyName}</h3>
            {deal.industry ? (
              <span className="rounded-full border border-[rgba(244,244,246,0.1)] px-2 py-0.5 text-[10px] text-ink-muted">
                {deal.industry}
              </span>
            ) : null}
            {deal.stage ? (
              <span className="rounded-full border border-[rgba(244,244,246,0.1)] px-2 py-0.5 text-[10px] text-ink-muted">
                {String(deal.stage).replaceAll("_", " ")}
              </span>
            ) : null}
            {confidenceBadge(deal.confidence)}
          </div>
          <p className="mt-1 text-sm text-ink-muted">
            {[deal.region, deal.yearFounded ? `Founded ${deal.yearFounded}` : null].filter(Boolean).join(" · ")}
          </p>
          {deal.description ? (
            <p className="mt-2 line-clamp-2 text-sm text-ink-body">{deal.description}</p>
          ) : null}
          <div className="mt-3 flex flex-wrap gap-4 text-xs text-ink-muted">
            {deal.capitalSeeking != null ? (
              <span>
                {t("portal.investor.deal.capital")}: ${deal.capitalSeeking.toLocaleString()}
              </span>
            ) : null}
            {deal.revenue != null ? (
              <span>
                {t("portal.investor.deal.revenue")}: ${deal.revenue.toLocaleString()}
              </span>
            ) : null}
            {deal.teamSize != null ? (
              <span>
                {t("portal.investor.deal.team")}: {deal.teamSize}
              </span>
            ) : null}
          </div>
          {deal.coInvestCount > 0 ? (
            <p className="mt-2 text-xs text-ink-muted">
              {t("portal.investor.deal.coInvest", { count: String(deal.coInvestCount) })}
            </p>
          ) : null}
        </div>
        <div className="flex shrink-0 flex-col items-center gap-2 md:items-end">
          <NojScoreGauge score={deal.nojScore} size="lg" />
          <div
            className="relative"
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
          >
            <span className="text-xl font-semibold text-ink-primary">{deal.matchPct}%</span>
            <span className="ml-1 text-[10px] uppercase text-ink-muted">{t("portal.investor.deal.match")}</span>
            {showTooltip && deal.matchReasons.length > 0 ? (
              <div className="absolute right-0 top-full z-20 mt-2 w-56 rounded-lg border border-[rgba(244,244,246,0.12)] bg-[#0f0f11] p-3 text-left text-xs text-ink-body shadow-lift">
                {deal.matchReasons.map((r) => (
                  <p key={r}>{r}</p>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy || deal.readOnly}
          onClick={onAccept}
          className="ds-btn-primary px-4 py-2 text-sm disabled:opacity-40"
        >
          {t("portal.investor.deal.accept")}
        </button>
        <button
          type="button"
          disabled={busy || deal.readOnly}
          onClick={onPass}
          className="ds-btn-outline px-4 py-2 text-sm disabled:opacity-40"
        >
          {t("portal.investor.deal.pass")}
        </button>
        <button
          type="button"
          disabled={busy || deal.readOnly}
          onClick={onSave}
          className="ds-btn-outline px-4 py-2 text-sm disabled:opacity-40"
        >
          {t("portal.investor.deal.save")}
        </button>
        {deal.packageId && onPreview ? (
          <button type="button" disabled={busy} onClick={onPreview} className="ds-btn-outline px-4 py-2 text-sm">
            {deal.readOnly ? t("portal.investor.deal.previewLocked") : t("portal.investor.deal.viewPackage")}
          </button>
        ) : null}
        {!deal.readOnly ? (
          <Link
            href={`/portal/investor/messages?founder=${deal.founderId}`}
            className="ds-btn-outline px-4 py-2 text-sm"
          >
            {t("portal.investor.deal.requestIntro")}
          </Link>
        ) : null}
      </div>
    </article>
  );
}
