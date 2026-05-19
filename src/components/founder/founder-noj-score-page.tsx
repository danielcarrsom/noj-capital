"use client";

import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  HelpCircle,
  XCircle
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { NojScoreGauge } from "@/components/investor/noj-score-gauge";
import { UpgradePrompt } from "@/components/portal/upgrade-prompt";
import { requiredDocumentTypes } from "@/lib/founder-constants";
import {
  PLATFORM_OVERALL_AVERAGE,
  PLATFORM_TOP_10_PERCENT,
  buildPriorityImprovements,
  categoryBreakdownRows,
  confidenceLabel,
  deriveNojScoreState,
  dispatchNojScoreAssistantContext,
  enrichActionPlan,
  industrySlug,
  parseBreakdownSections,
  platformTopPercent,
  scoreBand,
  stageAverageScore,
  verifiedCoveragePercent,
  type CategoryDisplayRow,
  type NojScoreRow
} from "@/lib/founder-noj-score";
import { useLanguage } from "@/lib/language-context";
import { canFounderAccessScoring } from "@/lib/plans";
import type { PlanTier } from "@/lib/types";

type DocRow = { id: string; document_type: string; status: string };
type PkgRow = {
  id: string;
  status: string;
  readiness_score: number;
  updated_at?: string | null;
};

function packageDocHref(slug: string): string {
  return `/portal/founder/package?highlight=${encodeURIComponent(slug)}`;
}

function confidenceBadgeClass(level: "high" | "medium" | "low" | null): string {
  if (level === "high") return "border-[#4ade80]/40 bg-[#4ade80]/10 text-[#4ade80]";
  if (level === "medium") return "border-[#f59e0b]/40 bg-[#f59e0b]/10 text-[#f59e0b]";
  if (level === "low") return "border-[#ef4444]/40 bg-[#ef4444]/10 text-[#ef4444]";
  return "border-zinc-700 text-zinc-500";
}

function barColor(score: number): string {
  if (score <= 40) return "#ef4444";
  if (score <= 70) return "#f59e0b";
  return "#4ade80";
}

function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-white/[0.06] ${className ?? ""}`} aria-hidden />;
}

function SummaryCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-black/30 p-4 shadow-card">
      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-500">{label}</p>
      <p className="font-display mt-2 text-2xl font-light text-[#f4f4f6]">{value}</p>
      {sub ? <p className="mt-1 text-xs text-zinc-500">{sub}</p> : null}
    </div>
  );
}

function StatusIcon({ status }: { status: CategoryDisplayRow["status"] }) {
  if (status === "strong") return <CheckCircle2 className="h-4 w-4 shrink-0 text-[#4ade80]" aria-hidden />;
  if (status === "watch") return <AlertTriangle className="h-4 w-4 shrink-0 text-[#f59e0b]" aria-hidden />;
  return <XCircle className="h-4 w-4 shrink-0 text-[#ef4444]" aria-hidden />;
}

function CategoryAccordion({
  rows,
  t,
  currentStage
}: {
  rows: CategoryDisplayRow[];
  t: (key: string, vars?: Record<string, string>) => string;
  currentStage?: string | null;
}) {
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const label = (key: string) => {
    const val = t(key);
    return val === key ? key : val;
  };

  return (
    <div className="space-y-2">
      {rows.map((row) => {
        const open = openKey === row.key;
        const isIndustryCat = row.key === "fundraising_readiness";
        const missingSlug = row.subcategories.find((s) => !s.met && s.documentSlug)?.documentSlug;

        return (
          <div key={row.key} className="overflow-hidden rounded-xl border border-white/8 bg-black/25">
            <button
              type="button"
              className="flex w-full items-start gap-3 px-4 py-4 text-left"
              onClick={() => setOpenKey(open ? null : row.key)}
            >
              <span className="mt-0.5 font-display text-sm text-zinc-600">{row.index}</span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium text-[#f4f4f6]">{t(`founderPackage.cat.${row.key}`)}</p>
                  <span className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] text-zinc-500">
                    {t("founderPackage.nojScore.weightBadge", { pct: String(row.weight) })}
                  </span>
                  <StatusIcon status={row.status} />
                </div>
                <div className="mt-2 flex items-center justify-between gap-2 text-xs text-zinc-500">
                  <span>
                    {t("founderPackage.nojScore.yourPoints", {
                      pts: String(row.weightedPoints),
                      max: String(row.weight)
                    })}
                  </span>
                  <span className="font-display text-base text-[#4ade80]">{row.score}</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full transition-all duration-700 ease-out"
                    style={{
                      width: mounted ? `${Math.min(100, row.score)}%` : "0%",
                      backgroundColor: barColor(row.score)
                    }}
                  />
                </div>
              </div>
              <span className="mt-1 flex shrink-0 items-center gap-1 text-[10px] uppercase tracking-wide text-zinc-500">
                {open ? t("founderPackage.nojScore.hideDetails") : t("founderPackage.nojScore.seeDetails")}
                {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </span>
            </button>
            {open ? (
              <div className="border-t border-white/5 px-4 py-4 text-sm">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                  {t("founderPackage.nojScore.whatMeasures")}
                </p>
                <p className="mt-2 leading-relaxed text-zinc-400">{label(row.measuresKey)}</p>
                {row.summary !== "—" ? <p className="mt-2 text-xs text-zinc-500">{row.summary}</p> : null}

                <ul className="mt-4 space-y-2">
                  {row.subcategories.map((sub) => (
                    <li key={sub.key} className="flex items-start gap-2 text-xs text-zinc-300">
                      {sub.met ? (
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4ade80]" />
                      ) : (
                        <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-600" />
                      )}
                      <span className={sub.met ? "" : "text-zinc-500"}>
                        {sub.labelKey.startsWith("founderPackage.") ? label(sub.labelKey) : sub.labelKey}
                      </span>
                    </li>
                  ))}
                </ul>

                {isIndustryCat && currentStage ? (
                  <p className="mt-4 text-xs text-zinc-500">{label(`founderPackage.nojScore.stageContext.${currentStage}`)}</p>
                ) : null}

                <div className="mt-4 rounded-lg border border-white/5 bg-white/[0.02] p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                    {t("founderPackage.nojScore.howImprove")}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-400">{label(row.improveKey)}</p>
                  {missingSlug ? (
                    <Link
                      href={packageDocHref(missingSlug)}
                      className="mt-3 inline-block text-xs font-medium text-[#f59e0b] hover:underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {t("founderPackage.nojScore.fixNow")} →
                    </Link>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

function FaqAccordion({ t }: { t: (key: string) => string }) {
  const [open, setOpen] = useState<number | null>(null);
  const items = [1, 2, 3, 4, 5] as const;
  return (
    <div className="divide-y divide-white/5 rounded-xl border border-white/8 bg-black/25">
      {items.map((n) => (
        <div key={n}>
          <button
            type="button"
            className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left"
            onClick={() => setOpen(open === n ? null : n)}
          >
            <span className="text-sm font-medium text-[#f4f4f6]">{t(`founderPackage.nojScore.faq.q${n}`)}</span>
            {open === n ? <ChevronUp className="h-4 w-4 shrink-0 text-zinc-500" /> : <ChevronDown className="h-4 w-4 shrink-0 text-zinc-500" />}
          </button>
          {open === n ? (
            <p className="border-t border-white/5 px-4 pb-4 text-sm leading-relaxed text-zinc-400">
              {t(`founderPackage.nojScore.faq.a${n}`)}
            </p>
          ) : null}
        </div>
      ))}
    </div>
  );
}

function stageLabel(t: (key: string) => string, stage: string): string {
  const key = `founderPackage.stage.${stage}`;
  const val = t(key);
  return val === key ? stage.replaceAll("_", " ") : val;
}

export function FounderNojScorePage({ planTier }: { planTier: PlanTier }) {
  const { t } = useLanguage();
  const paid = canFounderAccessScoring(planTier);

  const [loading, setLoading] = useState(true);
  const [packages, setPackages] = useState<PkgRow[]>([]);
  const [packageId, setPackageId] = useState("");
  const [documents, setDocuments] = useState<DocRow[]>([]);
  const [summaryPayload, setSummaryPayload] = useState<Record<string, unknown> | null>(null);
  const [latest, setLatest] = useState<NojScoreRow | null>(null);
  const [history, setHistory] = useState<NojScoreRow[]>([]);
  const [scoreMeaningOpen, setScoreMeaningOpen] = useState(false);

  const loadPackages = useCallback(async () => {
    const res = await fetch("/api/founder/packages");
    const json = await res.json();
    const rows = (json.data ?? []) as PkgRow[];
    setPackages(rows);
    setPackageId((prev) => prev || rows[0]?.id || "");
  }, []);

  const loadDocuments = useCallback(async (pid: string) => {
    const res = await fetch(`/api/founder/documents?packageId=${pid}`);
    const json = await res.json();
    setDocuments(json.data ?? []);
  }, []);

  const loadSummary = useCallback(async (pid: string) => {
    const res = await fetch(`/api/founder/packages/${pid}/summary`);
    const json = await res.json();
    if (res.ok) setSummaryPayload(json.data ?? null);
  }, []);

  const loadNojScore = useCallback(async (pid: string) => {
    const res = await fetch(`/api/founder/packages/${pid}/noj-score?history=1`);
    const json = await res.json();
    setLatest(json.data ?? null);
    setHistory(json.history ?? []);
  }, []);

  useEffect(() => {
    void loadPackages();
  }, [loadPackages]);

  useEffect(() => {
    if (!paid || !packageId) {
      setLoading(false);
      if (!packageId) setLatest(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    void (async () => {
      await Promise.all([loadDocuments(packageId), loadSummary(packageId), loadNojScore(packageId)]);
      if (!cancelled) setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [paid, packageId, loadDocuments, loadSummary, loadNojScore]);

  const currentPackage = useMemo(() => packages.find((p) => p.id === packageId), [packages, packageId]);

  const uploadedTypes = useMemo(() => new Set(documents.map((d) => d.document_type)), [documents]);
  const hasRequiredDocs = useMemo(
    () => requiredDocumentTypes.every((slug) => uploadedTypes.has(slug)),
    [uploadedTypes]
  );
  const packageSubmitted = Boolean(currentPackage && currentPackage.status !== "draft");
  const currentStage =
    summaryPayload?.current_stage != null ? String(summaryPayload.current_stage) : undefined;
  const industry = summaryPayload?.industry != null ? String(summaryPayload.industry) : undefined;
  const readinessScore = currentPackage?.readiness_score ?? 0;

  const coverage = verifiedCoveragePercent(documents, requiredDocumentTypes.length);
  const displayState = deriveNojScoreState({
    hasRequiredDocs,
    packageSubmitted,
    packageStatus: currentPackage?.status,
    latestScore: latest,
    scoreHistoryCount: history.length,
    packageUpdatedAt: currentPackage?.updated_at
  });

  const displayScore = displayState >= 3 ? (latest?.total_score ?? readinessScore ?? 0) : readinessScore ?? 0;
  const confidence = confidenceLabel(latest?.total_score ?? readinessScore);
  const band = scoreBand(displayScore);
  const topPct = platformTopPercent(displayScore);
  const industryKey = industrySlug(industry);
  const stageAvg = stageAverageScore(currentStage);

  const breakdownParsed = useMemo(() => parseBreakdownSections(latest?.breakdown ?? null), [latest]);
  const categoryRows = useMemo(() => categoryBreakdownRows(latest, documents), [latest, documents]);
  const priorityImprovements = useMemo(
    () => buildPriorityImprovements(categoryRows, breakdownParsed),
    [categoryRows, breakdownParsed]
  );
  const actionPlan = useMemo(
    () => enrichActionPlan(breakdownParsed.recommendations, categoryRows),
    [breakdownParsed.recommendations, categoryRows]
  );

  const derivedStrengths = useMemo(() => {
    if (breakdownParsed.strengths.length) return breakdownParsed.strengths;
    return categoryRows
      .filter((r) => r.score >= 70)
      .slice(0, 4)
      .map((r) => t(`founderPackage.cat.${r.key}`));
  }, [breakdownParsed.strengths, categoryRows, t]);

  const chartData = useMemo(
    () =>
      [...history]
        .reverse()
        .map((h, i) => ({
          label: h.created_at?.slice(0, 10) ?? `#${i + 1}`,
          score: h.total_score
        })),
    [history]
  );

  const benchmarkBars = useMemo(
    () => [
      { name: t("founderPackage.nojScore.benchmark.you"), value: displayScore, fill: "#4ade80" },
      { name: t("founderPackage.nojScore.benchmark.platform"), value: PLATFORM_OVERALL_AVERAGE, fill: "#71717a" },
      { name: t("founderPackage.nojScore.benchmark.top10"), value: PLATFORM_TOP_10_PERCENT, fill: "#f59e0b" }
    ],
    [displayScore, t]
  );

  useEffect(() => {
    if (!paid || !packageId) return;
    dispatchNojScoreAssistantContext({
      tab: "noj_score",
      state: displayState,
      totalScore: latest?.total_score ?? null,
      packageId
    });
  }, [paid, packageId, displayState, latest?.total_score]);

  const label = (key: string) => {
    const val = t(key);
    return val === key ? key : val;
  };

  if (!paid) {
    return (
      <div className="space-y-6 bg-[#060608] pb-16 text-[#f4f4f6]">
        <header>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-500">
            {t("founderPackage.nojScore.heroKicker")}
          </p>
          <h1 className="font-display mt-2 text-3xl font-light tracking-tight md:text-4xl">
            {t("founderPackage.nojScore.heroTitle")}
          </h1>
        </header>
        <UpgradePrompt
          title={t("founderPackage.nojScore.upgradeTitle")}
          body={t("founderPackage.nojScore.upgradeBody")}
        />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-4 rounded-2xl border border-white/10 bg-[#060608] p-6">
        <div className="grid gap-6 md:grid-cols-[220px_1fr]">
          <Skeleton className="mx-auto h-[220px] w-[220px] rounded-full" />
          <div className="space-y-3">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
        <Skeleton className="h-48" />
      </div>
    );
  }

  const stateLabelKey = `founderPackage.nojScore.state.${displayState}`;
  const lastEval = latest?.created_at?.slice(0, 10) ?? "—";

  return (
    <div className="space-y-10 bg-[#060608] pb-16 text-[#f4f4f6]">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-500">
            {t("founderPackage.nojScore.heroKicker")}
          </p>
          <h1 className="font-display mt-2 text-3xl font-light tracking-tight md:text-4xl">
            {t("founderPackage.nojScore.heroTitle")}
          </h1>
        </div>
        {packages.length > 1 ? (
          <select
            value={packageId}
            onChange={(e) => setPackageId(e.target.value)}
            className="ds-input max-w-xs text-sm"
            aria-label={t("founderPackage.selectPackage")}
          >
            {packages.map((pkg) => (
              <option key={pkg.id} value={pkg.id}>
                {pkg.id.slice(0, 8)} · {pkg.status}
              </option>
            ))}
          </select>
        ) : null}
      </header>

      <div className="space-y-10 rounded-2xl border border-white/10 bg-[#060608] p-6 shadow-card md:p-8">
        <section className="grid gap-8 md:grid-cols-[220px_minmax(0,1fr)] md:items-start">
          <div className="flex justify-center md:justify-start">
            <NojScoreGauge
              score={displayState >= 3 ? displayScore : displayScore || null}
              size="founderHero"
              animated={displayState >= 3}
              showLabel={false}
              suffix="/100"
            />
          </div>
          <div>
            <h2 className="font-display text-2xl font-light text-[#f4f4f6] md:text-3xl">
              {t("founderPackage.nojScore.heroReadinessTitle")}
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-400">
              {t(`founderPackage.nojScore.band.${band}`)}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span
                className={`rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-wide ${confidenceBadgeClass(confidence)}`}
              >
                {confidence
                  ? t(`founderPackage.nojScore.confidence.${confidence}`)
                  : t("founderPackage.nojScore.confidence.none")}
              </span>
              <span className="rounded-full border border-white/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-zinc-400">
                {t("founderPackage.nojScore.coveragePill", { pct: String(coverage) })}
              </span>
              {currentStage ? (
                <span className="rounded-full border border-[#4ade80]/30 bg-[#4ade80]/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#4ade80]">
                  {stageLabel(t, currentStage)}
                </span>
              ) : null}
            </div>
            <p className="mt-4 text-xs text-zinc-500">
              {t("founderPackage.nojScore.lastEvaluated", { date: lastEval })}
            </p>
            <button
              type="button"
              className="mt-4 flex items-center gap-2 text-xs font-medium text-zinc-400 hover:text-[#f4f4f6]"
              onClick={() => setScoreMeaningOpen((v) => !v)}
            >
              <HelpCircle className="h-3.5 w-3.5" />
              {t("founderPackage.nojScore.whatScoreMeans")}
              {scoreMeaningOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
            {scoreMeaningOpen ? (
              <p className="mt-2 max-w-xl text-xs leading-relaxed text-zinc-500">
                {t("founderPackage.nojScore.scoreMeaningBody")}
              </p>
            ) : null}
            {displayState < 3 ? (
              <p className="mt-4 rounded-lg border border-dashed border-zinc-700 bg-black/30 px-3 py-2 text-xs text-zinc-500">
                {t(stateLabelKey)}
              </p>
            ) : null}
          </div>
        </section>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard label={t("founderPackage.nojScore.card.overall")} value={String(displayScore)} sub="/100" />
          <SummaryCard
            label={t("founderPackage.nojScore.card.confidence")}
            value={confidence ? t(`founderPackage.nojScore.confidence.${confidence}`) : "—"}
          />
          <SummaryCard label={t("founderPackage.nojScore.card.coverage")} value={`${coverage}%`} />
          <SummaryCard
            label={t("founderPackage.nojScore.card.rank")}
            value={t("founderPackage.nojScore.topPercent", { pct: String(topPct) })}
            sub={t("founderPackage.nojScore.rankSub")}
          />
        </div>

        {displayState >= 3 ? (
          <>
            <section>
              <h3 className="font-display text-lg font-light text-[#f4f4f6]">
                {t("founderPackage.nojScore.breakdownTitle")}
              </h3>
              {breakdownParsed.headline ? <p className="mt-2 text-sm text-zinc-400">{breakdownParsed.headline}</p> : null}
              <div className="mt-5">
                <CategoryAccordion rows={categoryRows} t={t} currentStage={currentStage} />
              </div>
            </section>

            <section className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-[#4ade80]/20 bg-[#4ade80]/5 p-5">
                <h3 className="text-sm font-medium text-[#4ade80]">{t("founderPackage.nojScore.strengthsTitle")}</h3>
                <ul className="mt-4 space-y-3">
                  {derivedStrengths.length ? (
                    derivedStrengths.map((s) => (
                      <li
                        key={s}
                        className="flex gap-2 rounded-lg border border-[#4ade80]/15 bg-black/20 px-3 py-2 text-sm text-zinc-300"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4ade80]" />
                        {s}
                      </li>
                    ))
                  ) : (
                    <li className="text-sm text-zinc-500">{t("founderPackage.nojScore.noneYet")}</li>
                  )}
                </ul>
              </div>
              <div className="rounded-xl border border-[#ef4444]/20 bg-[#ef4444]/5 p-5">
                <h3 className="text-sm font-medium text-[#f59e0b]">{t("founderPackage.nojScore.priorityTitle")}</h3>
                <ul className="mt-4 space-y-3">
                  {priorityImprovements.length ? (
                    priorityImprovements.map((item) => (
                      <li
                        key={`${item.categoryKey}-${item.title}`}
                        className="flex flex-col gap-2 rounded-lg border border-[#f59e0b]/20 bg-black/20 px-3 py-3 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <span className="inline-block rounded bg-[#4ade80]/15 px-2 py-0.5 text-[10px] font-bold text-[#4ade80]">
                            +{item.pointsGain} {t("founderPackage.nojScore.pts")}
                          </span>
                          <p className="mt-2 text-sm text-zinc-300">{item.title}</p>
                        </div>
                        {item.documentSlug ? (
                          <Link
                            href={packageDocHref(item.documentSlug)}
                            className="shrink-0 text-xs font-medium text-[#f59e0b] hover:underline"
                          >
                            {t("founderPackage.nojScore.fixNow")} →
                          </Link>
                        ) : null}
                      </li>
                    ))
                  ) : (
                    <li className="text-sm text-zinc-500">{t("founderPackage.nojScore.noneYet")}</li>
                  )}
                </ul>
              </div>
            </section>

            <section>
              <h3 className="font-display text-lg font-light text-[#f4f4f6]">
                {t("founderPackage.nojScore.actionPlanTitle")}
              </h3>
              <p className="mt-1 text-sm text-zinc-500">{t("founderPackage.nojScore.actionPlanSub")}</p>
              <ol className="mt-5 space-y-3">
                {actionPlan.slice(0, 8).map((rec, i) => (
                  <li
                    key={`${rec.title}-${i}`}
                    className="flex flex-col gap-3 rounded-xl border border-white/8 bg-black/25 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex gap-4">
                      <span className="font-display text-2xl text-zinc-700">{i + 1}</span>
                      <div>
                        <span className="inline-block rounded-md bg-[#4ade80]/15 px-2.5 py-1 text-xs font-bold text-[#4ade80]">
                          +{rec.pointsGain ?? 5} {t("founderPackage.nojScore.pts")}
                        </span>
                        <p className="mt-2 text-sm font-medium text-[#f4f4f6]">{rec.title}</p>
                        {rec.detail ? <p className="mt-1 text-xs text-zinc-500">{rec.detail}</p> : null}
                        <div className="mt-2 flex flex-wrap gap-2 text-[10px] uppercase tracking-wide text-zinc-600">
                          {rec.categoryKey ? <span>{t(`founderPackage.cat.${rec.categoryKey}`)}</span> : null}
                          {rec.timeEstimate ? <span>· {rec.timeEstimate}</span> : null}
                        </div>
                      </div>
                    </div>
                    <Link
                      href={packageDocHref(rec.documentSlug ?? requiredDocumentTypes[0])}
                      className="ds-btn-outline shrink-0 px-4 text-xs"
                    >
                      {t("founderPackage.nojScore.start")} →
                    </Link>
                  </li>
                ))}
              </ol>
            </section>

            <section>
              <h3 className="font-display text-lg font-light text-[#f4f4f6]">
                {t("founderPackage.nojScore.benchmarkTitle")}
              </h3>
              <div className="mt-4 h-52 rounded-xl border border-white/8 bg-black/30 p-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={benchmarkBars} layout="vertical" margin={{ left: 8, right: 16 }}>
                    <CartesianGrid stroke="rgba(255,255,255,0.06)" horizontal={false} />
                    <XAxis type="number" domain={[0, 100]} tick={{ fill: "#71717a", fontSize: 10 }} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={100}
                      tick={{ fill: "#a1a1aa", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{ background: "#060608", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }}
                    />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                      {benchmarkBars.map((entry) => (
                        <Cell key={entry.name} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="mt-4 text-sm text-zinc-400">
                {t("founderPackage.nojScore.rankLine", { score: String(displayScore), pct: String(topPct) })}
              </p>
              <p className="mt-2 text-xs text-zinc-500">{t("founderPackage.nojScore.marketplaceStat")}</p>
              <div className="mt-4 rounded-lg border border-white/8 bg-black/20 px-4 py-3 text-sm text-zinc-400">
                <p>
                  {t("founderPackage.nojScore.stageAvg", {
                    stage: currentStage ? stageLabel(t, currentStage) : t("founderPackage.nojScore.allFounders"),
                    avg: String(stageAvg)
                  })}
                </p>
                <p className="mt-1">
                  {displayScore >= stageAvg
                    ? t("founderPackage.nojScore.aboveStage")
                    : t("founderPackage.nojScore.belowStage")}
                </p>
              </div>
            </section>

            {chartData.length > 1 ? (
              <section>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                  {t("founderPackage.nojScore.history")}
                </h3>
                <div className="mt-4 h-56 rounded-xl border border-white/8 bg-black/30 p-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                      <XAxis dataKey="label" tick={{ fill: "#71717a", fontSize: 10 }} axisLine={false} tickLine={false} />
                      <YAxis domain={[0, 100]} tick={{ fill: "#71717a", fontSize: 10 }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{ background: "#060608", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }}
                        labelStyle={{ color: "#a1a1aa" }}
                      />
                      <Line type="monotone" dataKey="score" stroke="#4ade80" strokeWidth={2} dot={{ fill: "#4ade80", r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </section>
            ) : null}

            <section className="rounded-xl border border-[#4ade80]/20 bg-[#4ade80]/5 p-6">
              <h3 className="font-display text-lg font-light text-[#f4f4f6]">
                {t("founderPackage.nojScore.industryTitle")}
              </h3>
              {industry ? (
                <p className="mt-1 text-xs uppercase tracking-[0.12em] text-[#4ade80]">{industry}</p>
              ) : null}
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                {label(`founderPackage.nojScore.industry.${industryKey}`)}
              </p>
              {currentStage ? (
                <p className="mt-3 text-xs text-zinc-500">{label(`founderPackage.nojScore.stageContext.${currentStage}`)}</p>
              ) : null}
            </section>

            <section>
              <h3 className="font-display text-lg font-light text-[#f4f4f6]">{t("founderPackage.nojScore.faqTitle")}</h3>
              <div className="mt-4">
                <FaqAccordion t={t} />
              </div>
            </section>
          </>
        ) : (
          <div className="rounded-xl border border-dashed border-zinc-700 bg-black/20 p-8 text-center">
            <Circle className="mx-auto mb-3 h-10 w-10 text-zinc-600" />
            <p className="text-sm text-zinc-500">{t(stateLabelKey)}</p>
            {displayState === 1 ? (
              <Link href={packageDocHref(requiredDocumentTypes[0])} className="ds-btn-primary mt-4 inline-flex px-5 text-sm">
                {t("founderPackage.nojScore.uploadNow")}
              </Link>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
