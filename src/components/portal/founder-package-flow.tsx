"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Lock } from "lucide-react";
import { FounderMarketplace } from "@/components/portal/founder-marketplace";
import { UpgradePrompt } from "@/components/portal/upgrade-prompt";
import {
  founderDocumentCategoryGroups,
  slugToLabel,
  requiredDocumentTypes,
  documentStatusBadgeClass
} from "@/lib/founder-constants";
import { downloadFounderPackagePdf } from "@/lib/founder-package-pdf";
import { useLanguage } from "@/lib/language-context";
import { NOJ_SCORE_CATEGORY_KEYS } from "@/lib/noj-ai-schema";
import { canFounderAccessMarketplace, canFounderAccessScoring } from "@/lib/plans";
import type { DocumentStatus, PlanTier } from "@/lib/types";

type PkgRow = {
  id: string;
  status: string;
  readiness_score: number;
  official_report_sent_at?: string | null;
  updated_at?: string | null;
};

type DocRow = {
  id: string;
  document_type: string;
  status: DocumentStatus;
  storage_path: string;
  admin_note?: string | null;
  uploaded_at?: string;
};

type NojScoreRow = {
  id: string;
  total_score: number;
  category_scores?: Record<string, { score?: number; summary?: string }> | null;
  breakdown?: Record<string, unknown> | null;
  model?: string;
  created_at?: string;
};

type TabId = "documentation" | "preverification" | "summary" | "marketplace";

function docLabel(t: (key: string) => string, slug: string, fallback: string): string {
  const key = `founderPackage.docName.${slug}`;
  const val = t(key);
  return val === key ? fallback : val;
}

function docGroupField(
  t: (key: string) => string,
  kind: string,
  field: "heading" | "description",
  fallback: string
): string {
  const key = `founderPackage.docGroup.${kind}.${field}`;
  const val = t(key);
  return val === key ? fallback : val;
}

function Gauge({ value, scoreLabel }: { value: number; scoreLabel: string }) {
  const v = Math.min(100, Math.max(0, value));
  const angle = (v / 100) * 360;
  return (
    <div className="relative mx-auto flex h-40 w-40 items-center justify-center">
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: `conic-gradient(#4ade80 ${angle}deg, rgba(255,255,255,0.08) 0)`
        }}
      />
      <div className="absolute inset-[10px] flex flex-col items-center justify-center rounded-full bg-[#060608] text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
        <p className="font-display text-3xl font-light text-[#f4f4f6]">{v}</p>
        <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-zinc-500">{scoreLabel}</p>
      </div>
    </div>
  );
}

function LockedTabNotice({ paidOnly, t }: { paidOnly?: boolean; t: (key: string) => string }) {
  return (
    <div className="rounded-2xl border border-hairline border-dashed border-zinc-700 bg-black/40 p-10 text-center">
      <Lock className="mx-auto mb-4 h-8 w-8 text-zinc-500" aria-hidden />
      <p className="font-display text-lg text-[#f4f4f6]">
        {paidOnly ? t("founderPackage.locked.workflow") : t("founderPackage.locked.steps")}
      </p>
      <p className="mt-2 text-sm text-zinc-500">
        {paidOnly ? t("founderPackage.locked.bodyPaid") : t("founderPackage.locked.bodyFree")}
      </p>
      {paidOnly ? (
        <Link href="/pricing" className="ds-btn-primary mt-6 inline-flex px-5">
          {t("founderPackage.viewPricing")}
        </Link>
      ) : null}
    </div>
  );
}

export function FounderPackageFlow({ planTier }: { planTier: PlanTier }) {
  const { t } = useLanguage();
  const searchParams = useSearchParams();
  const paid = canFounderAccessScoring(planTier);
  const marketPaid = canFounderAccessMarketplace(planTier);
  const [tab, setTab] = useState<TabId>("documentation");
  const [packages, setPackages] = useState<PkgRow[]>([]);
  const [currentPackageId, setCurrentPackageId] = useState("");
  const [documents, setDocuments] = useState<DocRow[]>([]);
  const [nojScore, setNojScore] = useState<NojScoreRow | null>(null);
  const [summaryPayload, setSummaryPayload] = useState<Record<string, unknown> | null>(null);
  const [message, setMessage] = useState("");
  const [highlightDocSlug, setHighlightDocSlug] = useState<string | null>(null);

  const loadPackages = useCallback(async () => {
    const res = await fetch("/api/founder/packages");
    const json = await res.json();
    setPackages(json.data ?? []);
    setCurrentPackageId((prev) => prev || json.data?.[0]?.id || "");
  }, []);

  const loadDocuments = useCallback(async () => {
    if (!currentPackageId) return;
    const res = await fetch(`/api/founder/documents?packageId=${currentPackageId}`);
    const json = await res.json();
    setDocuments(json.data ?? []);
  }, [currentPackageId]);

  const loadNojScore = useCallback(async () => {
    if (!currentPackageId || !paid) return;
    const res = await fetch(`/api/founder/packages/${currentPackageId}/noj-score`);
    const json = await res.json();
    setNojScore(json.data ?? null);
  }, [currentPackageId, paid]);

  const loadSummary = useCallback(async () => {
    if (!currentPackageId || !paid) return;
    const res = await fetch(`/api/founder/packages/${currentPackageId}/summary`);
    const json = await res.json();
    if (res.ok) setSummaryPayload(json.data ?? null);
  }, [currentPackageId, paid]);

  useEffect(() => {
    void loadPackages();
  }, [loadPackages]);

  useEffect(() => {
    const highlight = searchParams.get("highlight")?.trim();
    if (!highlight) return;
    setHighlightDocSlug(highlight);
    setTab("documentation");
    const timer = window.setTimeout(() => {
      document.getElementById(`founder-doc-${highlight}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [searchParams]);

  useEffect(() => {
    if (currentPackageId) {
      void loadDocuments();
      void loadNojScore();
      void loadSummary();
    }
  }, [currentPackageId, loadDocuments, loadNojScore, loadSummary]);

  const currentPackage = useMemo(
    () => packages.find((p) => p.id === currentPackageId),
    [packages, currentPackageId]
  );

  const latestBySlug = useMemo(() => {
    const m = new Map<string, DocRow>();
    const sorted = [...documents].sort(
      (a, b) => new Date(b.uploaded_at ?? 0).getTime() - new Date(a.uploaded_at ?? 0).getTime()
    );
    for (const d of sorted) {
      if (!m.has(d.document_type)) m.set(d.document_type, d);
    }
    return m;
  }, [documents]);

  const uploadedTypes = useMemo(() => new Set(documents.map((d) => d.document_type)), [documents]);

  const hasRequired = useMemo(
    () => requiredDocumentTypes.every((t) => uploadedTypes.has(t)),
    [uploadedTypes]
  );

  const docCounters = useMemo(() => {
    return {
      verified: documents.filter((d) => d.status === "verified").length,
      underReview: documents.filter((d) => d.status === "under_review").length,
      actionRequired: documents.filter((d) => d.status === "action_required").length,
      pending: documents.filter((d) => d.status === "pending").length
    };
  }, [documents]);

  const tab1Submitted = currentPackage && currentPackage.status !== "draft";
  const tab2Complete =
    !!currentPackage && currentPackage.status === "ready" && nojScore !== null && nojScore.id.length > 0;
  const tab3Complete =
    !!currentPackage?.official_report_sent_at && Boolean(currentPackage.official_report_sent_at.length);

  const tab2Reachable = paid && !!tab1Submitted;
  const tab3Reachable = paid && tab2Complete;
  const tab4Reachable = paid && marketPaid && tab3Complete;

  function tabLocked(id: TabId): boolean {
    if (!paid) return id !== "documentation";
    if (id === "documentation") return false;
    if (id === "preverification") return !tab2Reachable;
    if (id === "summary") return !tab3Reachable;
    return !tab4Reachable;
  }

  async function uploadForSlug(e: FormEvent<HTMLFormElement>, slug: string) {
    e.preventDefault();
    if (!paid) return;

    let packageId = currentPackageId;
    if (!packageId) {
      const res = await fetch("/api/founder/packages", { method: "POST" });
      const json = await res.json();
      if (!res.ok) {
        setMessage(json.error ?? t("founderPackage.msg.createFail"));
        return;
      }
      setPackages((prev) => [json.data, ...prev]);
      packageId = json.data.id as string;
      setCurrentPackageId(packageId);
    }

    const fd = new FormData(e.currentTarget);
    fd.set("packageId", packageId);
    fd.set("documentType", slug);
    const fileInput = fd.get("file");
    if (!fileInput || !(fileInput instanceof File) || fileInput.size === 0) {
      setMessage(t("founderPackage.msg.pickFile"));
      return;
    }

    const res = await fetch("/api/founder/documents", { method: "POST", body: fd });
    if (res.ok) {
      await loadDocuments();
      setMessage(t("founderPackage.msg.uploaded"));
      e.currentTarget.reset();
    } else setMessage(t("founderPackage.msg.uploadFail"));
  }

  async function deleteDoc(doc: DocRow) {
    if (!paid) return;
    const qs = `documentId=${doc.id}&storagePath=${encodeURIComponent(doc.storage_path)}`;
    const res = await fetch(`/api/founder/documents?${qs}`, { method: "DELETE" });
    if (res.ok) {
      await loadDocuments();
      setMessage(t("founderPackage.msg.removed"));
    } else setMessage(t("founderPackage.msg.deleteFail"));
  }

  async function submitVerification() {
    if (!paid) return;
    setMessage("");

    let pid = currentPackageId;
    if (!pid) {
      const res = await fetch("/api/founder/packages", { method: "POST" });
      const json = await res.json();
      if (!res.ok) {
        setMessage(json.error ?? t("founderPackage.msg.createFail"));
        return;
      }
      setPackages((prev) => [json.data, ...prev]);
      pid = json.data.id as string;
      setCurrentPackageId(pid);
    }

    if (!hasRequired) {
      setMessage(t("founderPackage.msg.uploadAll"));
      return;
    }

    const res = await fetch(`/api/founder/packages/${pid}/transition`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target_status: "under_review" })
    });
    const json = await res.json();
    if (!res.ok) {
      setMessage(json.error ?? t("founderPackage.msg.submitFail"));
      return;
    }

    await fetch("/api/founder/verification-notify-stub", { method: "POST" }).catch(() => null);

    await loadPackages();
    setMessage(t("founderPackage.msg.submitted"));
  }

  async function downloadPdf() {
    await downloadFounderPackagePdf({
      company_name: summaryPayload?.company_name as string | undefined,
      founder_name: summaryPayload?.founder_name as string | undefined,
      industry: summaryPayload?.industry as string | undefined,
      region: summaryPayload?.region as string | undefined,
      readiness_score: (summaryPayload?.readiness_score as number | undefined) ?? currentPackage?.readiness_score,
      noj_score_total: nojScore?.total_score ?? null,
      documents: documents.map((d) => ({ document_type: d.document_type, status: d.status }))
    });
  }

  async function sendOfficialReport() {
    if (!currentPackageId) return;
    const res = await fetch(`/api/founder/packages/${currentPackageId}/official-report`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ channel: "email_stub" })
    });
    const json = await res.json();
    if (res.ok) {
      await loadPackages();
      setMessage(t("founderPackage.msg.reportSent"));
      return;
    }
    setMessage(json.error ?? t("founderPackage.msg.reportFail"));
  }

  function renderCountersBar() {
    return (
      <div className="sticky top-0 z-30 mb-6 border-b border-zinc-800/80 bg-[#060608]/95 py-4 backdrop-blur-md">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { k: t("founderPackage.counter.verified"), v: docCounters.verified, cls: "text-semantic-success" },
            { k: t("founderPackage.counter.review"), v: docCounters.underReview, cls: "text-amber-200" },
            { k: t("founderPackage.counter.action"), v: docCounters.actionRequired, cls: "text-red-200" },
            { k: t("founderPackage.counter.pending"), v: docCounters.pending, cls: "text-zinc-300" }
          ].map((c) => (
            <div
              key={c.k}
              className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-center shadow-card"
            >
              <p className={`font-display text-2xl font-light ${c.cls}`}>{c.v}</p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-500">{c.k}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  function renderDocumentation() {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#070708] shadow-card">
        {paid ? renderCountersBar() : null}

        <div className="space-y-6 p-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div>
              <h2 className="font-display text-xl font-light text-[#f4f4f6]">{t("founderPackage.doc.title")}</h2>
              <p className="mt-2 max-w-xl text-sm text-zinc-500">{t("founderPackage.doc.subtitle")}</p>
              <Link href="/finprep" className="ds-btn-outline mt-4 inline-flex text-sm">
                {t("founderPackage.doc.finprep")}
              </Link>
            </div>
            {paid ? (
              <div className="flex flex-wrap gap-2">
                <button type="button" className="ds-btn-outline px-4 text-xs" onClick={() => void loadDocuments()}>
                  {t("founderPackage.doc.refresh")}
                </button>
                <button
                  type="button"
                  className="ds-btn-primary px-4 text-xs disabled:opacity-40"
                  disabled={!hasRequired || currentPackage?.status === "under_review" || currentPackage?.status === "ready"}
                  onClick={() => void submitVerification()}
                >
                  {t("founderPackage.doc.submitVerify")}
                </button>
              </div>
            ) : (
              <p className="max-w-xs text-xs text-zinc-500">{t("founderPackage.doc.freeHint")}</p>
            )}
          </div>

          {founderDocumentCategoryGroups.map((group) => (
            <div key={group.kind} className="rounded-2xl border border-white/8 bg-black/30 p-5">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                {docGroupField(t, group.kind, "heading", group.heading)}
              </h3>
              <p className="mt-1 text-xs text-zinc-600">{docGroupField(t, group.kind, "description", group.description)}</p>
              <ul className="mt-4 space-y-4">
                {group.documents.map((def) => {
                  const row = latestBySlug.get(def.slug);
                  return (
                    <li
                      key={def.slug}
                      id={`founder-doc-${def.slug}`}
                      className={`flex flex-col gap-3 border-b border-white/5 pb-4 last:border-0 last:pb-0 md:flex-row md:items-center md:justify-between ${
                        highlightDocSlug === def.slug ? "rounded-xl ring-2 ring-[#f59e0b]/60 ring-offset-2 ring-offset-[#070708]" : ""
                      }`}
                    >
                      <div>
                        <p className="text-sm text-[#f4f4f6]">{docLabel(t, def.slug, def.label)}</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                              def.optional ? "border-zinc-600 text-zinc-500" : "border-semantic-success/50 text-semantic-success"
                            }`}
                          >
                            {def.optional ? t("founderPackage.optional") : t("founderPackage.required")}
                          </span>
                          {row ? (
                            <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${documentStatusBadgeClass(row.status)}`}>
                              {(() => {
                                const sk = `founderPackage.docStatus.${row.status}`;
                                const lbl = t(sk);
                                return lbl === sk ? row.status.replaceAll("_", " ") : lbl;
                              })()}
                            </span>
                          ) : (
                            <span className="rounded-full border border-zinc-700 px-2 py-0.5 text-[10px] text-zinc-500">{t("founderPackage.notUploaded")}</span>
                          )}
                        </div>
                        {row?.admin_note ? (
                          <p className="mt-2 text-xs text-zinc-500">{t("founderPackage.adminNote")} {row.admin_note}</p>
                        ) : null}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {paid && row ? (
                          <button
                            type="button"
                            className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-zinc-400 hover:border-red-400/50 hover:text-red-200"
                            onClick={() => void deleteDoc(row)}
                          >
                            {t("founderPackage.removeLatest")}
                          </button>
                        ) : null}
                        {paid ? (
                          <form onSubmit={(ev) => void uploadForSlug(ev, def.slug)} className="flex flex-wrap items-center gap-2">
                            <input name="file" type="file" className="max-w-[200px] text-xs text-zinc-400" required />
                            <button type="submit" className="rounded-lg border border-semantic-success/40 bg-semantic-success/10 px-3 py-1.5 text-xs font-medium text-semantic-success">
                              {t("founderPackage.upload")}
                            </button>
                          </form>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    );
  }

  function renderPreVerification() {
    if (!paid) return <UpgradePrompt title={t("founderPackage.upgrade.verifyTitle")} body={t("founderPackage.upgrade.verifyBody")} />;
    if (tabLocked("preverification")) return <LockedTabNotice t={t} />;

    const pendingReview = currentPackage?.status === "under_review";
    const noScoreYet = !nojScore?.id;

    if (pendingReview && noScoreYet) {
      return (
        <div className="space-y-4 rounded-2xl border border-white/10 bg-[#070708] p-8 text-center shadow-card">
          <p className="font-display text-xl text-[#f4f4f6]">{t("founderPackage.preverify.title")}</p>
          <p className="mx-auto max-w-md text-sm text-zinc-500">{t("founderPackage.preverify.body")}</p>
          <p className="text-xs text-zinc-600">
            {t("founderPackage.preverify.status")} {currentPackage?.status}
          </p>
        </div>
      );
    }

    if (!nojScore) {
      return (
        <div className="rounded-2xl border border-white/10 bg-[#070708] p-8 text-center shadow-card">
          <p className="text-sm text-zinc-500">{t("founderPackage.scorePending")}</p>
        </div>
      );
    }

    return (
      <div className="space-y-8 rounded-2xl border border-white/10 bg-[#070708] p-6 shadow-card">
        <div className="flex flex-col items-center gap-6 md:flex-row md:items-start md:justify-between">
          <div className="text-center md:text-left">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">{t("founderPackage.preverifyResults")}</p>
            <h2 className="font-display mt-2 text-2xl font-light text-[#f4f4f6]">{t("founderPackage.readinessTitle")}</h2>
            <p className="mt-2 max-w-lg text-sm text-zinc-500">
              {t("founderPackage.modelLine", {
                model: nojScore.model ?? "claude-sonnet-4-20250514",
                date: nojScore.created_at?.slice(0, 10) ?? "—"
              })}
            </p>
          </div>
          <Gauge value={nojScore.total_score} scoreLabel={t("founderPackage.gauge.label")} />
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {NOJ_SCORE_CATEGORY_KEYS.map((key) => {
            const slice = nojScore.category_scores?.[key];
            const sc = slice?.score ?? 0;
            return (
              <div key={key} className="rounded-xl border border-white/8 bg-black/30 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-[#f4f4f6]">{t(`founderPackage.cat.${key}`)}</p>
                  <span className="font-display text-lg text-semantic-success">{sc}</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-zinc-500">{slice?.summary ?? "—"}</p>
              </div>
            );
          })}
        </div>

        {nojScore.breakdown && typeof nojScore.breakdown === "object" ? (
          <div className="rounded-xl border border-white/8 bg-black/20 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">{t("founderPackage.execNarrative")}</p>
            <pre className="mt-3 overflow-auto text-xs text-zinc-400">{JSON.stringify(nojScore.breakdown, null, 2)}</pre>
          </div>
        ) : null}
      </div>
    );
  }

  function renderSummary() {
    if (!paid) return <LockedTabNotice paidOnly t={t} />;
    if (tabLocked("summary")) return <LockedTabNotice t={t} />;

    return (
      <div className="space-y-6 rounded-2xl border border-white/10 bg-[#070708] p-6 shadow-card">
        <div>
          <h2 className="font-display text-2xl font-light text-[#f4f4f6]">{t("founderPackage.summary.title")}</h2>
          <p className="mt-2 text-sm text-zinc-500">{t("founderPackage.summary.subtitle")}</p>
        </div>

        <section className="rounded-xl border border-white/8 bg-black/25 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500">{t("founderPackage.summary.companySnap")}</h3>
          <dl className="mt-3 grid gap-2 text-sm text-[#f4f4f6] md:grid-cols-2">
            <div>
              <dt className="text-zinc-500">{t("founderPackage.summary.company")}</dt>
              <dd>{String(summaryPayload?.company_name ?? "—")}</dd>
            </div>
            <div>
              <dt className="text-zinc-500">{t("founderPackage.summary.founder")}</dt>
              <dd>{String(summaryPayload?.founder_name ?? "—")}</dd>
            </div>
            <div>
              <dt className="text-zinc-500">{t("founderPackage.summary.stage")}</dt>
              <dd>{String(summaryPayload?.current_stage ?? "—")}</dd>
            </div>
            <div>
              <dt className="text-zinc-500">{t("founderPackage.summary.capital")}</dt>
              <dd>{String(summaryPayload?.capital_seeking ?? "—")}</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-xl border border-white/8 bg-black/25 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500">{t("founderPackage.summary.verifyDocs")}</h3>
          <ul className="mt-3 space-y-2 text-sm text-zinc-400">
            {documents.length ? (
              documents.map((d) => (
                <li key={d.id}>
                  <span className="text-[#f4f4f6]">{docLabel(t, d.document_type, slugToLabel(d.document_type))}</span> ·{" "}
                  {(() => {
                    const sk = `founderPackage.docStatus.${d.status}`;
                    const lbl = t(sk);
                    return lbl === sk ? d.status.replaceAll("_", " ") : lbl;
                  })()}
                  {d.admin_note ? (
                    <span className="block text-xs text-zinc-500">
                      {t("founderPackage.summary.note")} {d.admin_note}
                    </span>
                  ) : null}
                </li>
              ))
            ) : (
              <li>{t("founderPackage.summary.noDocs")}</li>
            )}
          </ul>
        </section>

        <section className="rounded-xl border border-white/8 bg-black/25 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500">{t("founderPackage.summary.nojTitle")}</h3>
          {nojScore ? (
            <div className="mt-3 flex flex-col items-start gap-4 md:flex-row md:items-center">
              <Gauge value={nojScore.total_score} scoreLabel={t("founderPackage.gauge.label")} />
              <p className="text-sm text-zinc-400">{t("founderPackage.summary.nojBody")}</p>
            </div>
          ) : (
            <p className="mt-3 text-sm text-zinc-500">{t("founderPackage.summary.awaiting")}</p>
          )}
        </section>

        <div className="flex flex-wrap gap-3">
          <button type="button" className="ds-btn-outline" onClick={() => void loadSummary()}>
            {t("founderPackage.summary.refresh")}
          </button>
          <button type="button" className="ds-btn-outline" onClick={() => void downloadPdf()}>
            {t("founderPackage.summary.downloadPdf")}
          </button>
          <button
            type="button"
            className="ds-btn-primary px-5"
            disabled={Boolean(currentPackage?.official_report_sent_at)}
            onClick={() => void sendOfficialReport()}
          >
            {currentPackage?.official_report_sent_at ? t("founderPackage.summary.reportSent") : t("founderPackage.summary.sendReport")}
          </button>
        </div>
        {currentPackage?.official_report_sent_at ? (
          <p className="text-xs text-semantic-success">
            {t("founderPackage.summary.sentAt", {
              date: new Date(currentPackage.official_report_sent_at).toLocaleString()
            })}
          </p>
        ) : null}
      </div>
    );
  }

  function renderMarketplace() {
    if (!paid || !marketPaid) {
      return <UpgradePrompt title={t("founderPackage.market.upgradeTitle")} body={t("founderPackage.market.upgradeBody")} />;
    }
    if (tabLocked("marketplace")) return <LockedTabNotice t={t} />;

    return (
      <div className="space-y-4">
        <p className="text-sm text-zinc-500">{t("founderPackage.market.body")}</p>
        <FounderMarketplace planTier={planTier} />
      </div>
    );
  }

  return (
    <div className="space-y-8 bg-[#060608] pb-16 text-[#f4f4f6]">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-500">{t("founderPackage.workspace.kicker")}</p>
        <h1 className="font-display mt-2 text-3xl font-light tracking-tight md:text-4xl">{t("founderPackage.workspace.title")}</h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-500">{t("founderPackage.workspace.subtitle")}</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <select
          value={currentPackageId}
          onChange={(e) => setCurrentPackageId(e.target.value)}
          className="ds-input max-w-md text-sm"
        >
          <option value="">{t("founderPackage.selectPackage")}</option>
          {packages.map((pkg) => (
            <option key={pkg.id} value={pkg.id}>
              {pkg.id.slice(0, 8)} · {pkg.status} · score {pkg.readiness_score}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="ds-btn-outline text-sm"
          onClick={async () => {
            const res = await fetch("/api/founder/packages", { method: "POST" });
            const json = await res.json();
            if (res.ok) {
              setPackages((p) => [json.data, ...p]);
              setCurrentPackageId(json.data.id);
            }
          }}
        >
          {t("founderPackage.newPackage")}
        </button>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
        {(
          [
            ["documentation", "founderPackage.tab.documentation"],
            ["preverification", "founderPackage.tab.preverification"],
            ["summary", "founderPackage.tab.summary"],
            ["marketplace", "founderPackage.tab.marketplace"]
          ] as const
        ).map(([id, labelKey]) => {
          const locked = tabLocked(id as TabId);
          return (
            <button
              key={id}
              type="button"
              disabled={locked}
              onClick={() => setTab(id as TabId)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-[14px] font-medium transition ${
                tab === id
                  ? "bg-[#f4f4f6] text-[#060608]"
                  : locked
                    ? "cursor-not-allowed border border-transparent text-zinc-600 opacity-60"
                    : "border border-white/15 text-zinc-300 hover:border-semantic-success/40 hover:text-semantic-success"
              }`}
            >
              {locked ? <Lock className="h-3.5 w-3.5" aria-hidden /> : null}
              {t(labelKey)}
            </button>
          );
        })}
      </div>

      {tab === "documentation" ? renderDocumentation() : null}
      {tab === "preverification" ? renderPreVerification() : null}
      {tab === "summary" ? renderSummary() : null}
      {tab === "marketplace" ? renderMarketplace() : null}

      {!paid ? (
        <div className="max-w-xl">
          <UpgradePrompt title={t("founderPackage.unlock.title")} body={t("founderPackage.unlock.body")} />
        </div>
      ) : null}

      {message ? <p className="text-sm text-zinc-500">{message}</p> : null}
    </div>
  );
}
