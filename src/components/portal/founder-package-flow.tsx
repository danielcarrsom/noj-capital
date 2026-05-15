"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { Lock } from "lucide-react";
import { FounderMarketplace } from "@/components/portal/founder-marketplace";
import { UpgradePrompt } from "@/components/portal/upgrade-prompt";
import {
  founderDocumentCategoryGroups,
  slugToLabel,
  requiredDocumentTypes,
  documentStatusBadgeClass
} from "@/lib/founder-constants";
import { NOJ_SCORE_CATEGORY_KEYS } from "@/lib/noj-ai-schema";
import { canFounderAccessMarketplace, canFounderAccessScoring } from "@/lib/plans";
import type { DocumentStatus, PlanTier } from "@/lib/types";

type PkgRow = {
  id: string;
  status: string;
  readiness_score: number;
  official_report_sent_at?: string | null;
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

const categoryTitle: Record<(typeof NOJ_SCORE_CATEGORY_KEYS)[number], string> = {
  team_leadership: "Team & leadership",
  product_market_fit: "Product–market fit",
  financial_discipline: "Financial discipline",
  legal_compliance: "Legal & compliance",
  traction_execution: "Traction & execution",
  documentation_quality: "Documentation quality",
  fundraising_readiness: "Fundraising readiness"
};

function Gauge({ value }: { value: number }) {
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
        <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-zinc-500">NOJ score</p>
      </div>
    </div>
  );
}

function LockedTabNotice({ paidOnly }: { paidOnly?: boolean }) {
  return (
    <div className="rounded-2xl border border-hairline border-dashed border-zinc-700 bg-black/40 p-10 text-center">
      <Lock className="mx-auto mb-4 h-8 w-8 text-zinc-500" aria-hidden />
      <p className="font-display text-lg text-[#f4f4f6]">{paidOnly ? "Verified Founder workflow" : "Complete prior steps"}</p>
      <p className="mt-2 text-sm text-zinc-500">
        {paidOnly ? "Upgrade to Verified Founder to unlock sequential verification." : "Finish the previous tab to continue."}
      </p>
      {paidOnly ? (
        <Link href="/pricing" className="ds-btn-primary mt-6 inline-flex px-5">
          View pricing
        </Link>
      ) : null}
    </div>
  );
}

export function FounderPackageFlow({ planTier }: { planTier: PlanTier }) {
  const paid = canFounderAccessScoring(planTier);
  const marketPaid = canFounderAccessMarketplace(planTier);
  const [tab, setTab] = useState<TabId>("documentation");
  const [packages, setPackages] = useState<PkgRow[]>([]);
  const [currentPackageId, setCurrentPackageId] = useState("");
  const [documents, setDocuments] = useState<DocRow[]>([]);
  const [nojScore, setNojScore] = useState<NojScoreRow | null>(null);
  const [summaryPayload, setSummaryPayload] = useState<Record<string, unknown> | null>(null);
  const [message, setMessage] = useState("");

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
        setMessage(json.error ?? "Could not create package.");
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
      setMessage("Pick a file to upload.");
      return;
    }

    const res = await fetch("/api/founder/documents", { method: "POST", body: fd });
    if (res.ok) {
      await loadDocuments();
      setMessage("Document uploaded.");
      e.currentTarget.reset();
    } else setMessage("Upload failed.");
  }

  async function deleteDoc(doc: DocRow) {
    if (!paid) return;
    const qs = `documentId=${doc.id}&storagePath=${encodeURIComponent(doc.storage_path)}`;
    const res = await fetch(`/api/founder/documents?${qs}`, { method: "DELETE" });
    if (res.ok) {
      await loadDocuments();
      setMessage("Document removed.");
    } else setMessage("Delete failed.");
  }

  async function submitVerification() {
    if (!paid) return;
    setMessage("");

    let pid = currentPackageId;
    if (!pid) {
      const res = await fetch("/api/founder/packages", { method: "POST" });
      const json = await res.json();
      if (!res.ok) {
        setMessage(json.error ?? "Could not create package.");
        return;
      }
      setPackages((prev) => [json.data, ...prev]);
      pid = json.data.id as string;
      setCurrentPackageId(pid);
    }

    if (!hasRequired) {
      setMessage("Upload all required documents first.");
      return;
    }

    const res = await fetch(`/api/founder/packages/${pid}/transition`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target_status: "under_review" })
    });
    const json = await res.json();
    if (!res.ok) {
      setMessage(json.error ?? "Could not submit for verification.");
      return;
    }

    await fetch("/api/founder/verification-notify-stub", { method: "POST" }).catch(() => null);

    await loadPackages();
    setMessage("Submitted for verification — our diligence team has been alerted (notifications stub).");
  }

  async function downloadPdf() {
    const jsPDFModule = await import("jspdf");
    const jsPDF = jsPDFModule.default;
    const pdf = new jsPDF();
    let y = 16;
    pdf.setFontSize(14);
    pdf.text("NOJ Capital — Verification summary", 14, y);
    y += 10;
    pdf.setFontSize(10);
    const lines = [
      `Company: ${String(summaryPayload?.company_name ?? "—")}`,
      `Founder: ${String(summaryPayload?.founder_name ?? "—")}`,
      `Industry: ${String(summaryPayload?.industry ?? "—")}`,
      `Region: ${String(summaryPayload?.region ?? "—")}`,
      `Readiness snapshot: ${String(summaryPayload?.readiness_score ?? currentPackage?.readiness_score ?? "—")}`,
      nojScore ? `NOJ Score (verified): ${nojScore.total_score}` : null,
      `Generated: ${new Date().toISOString().slice(0, 10)}`
    ].filter(Boolean) as string[];
    for (const line of lines) {
      pdf.text(line, 14, y);
      y += 6;
    }
    y += 4;
    pdf.setFont("helvetica", "bold");
    pdf.text("Document snapshot", 14, y);
    pdf.setFont("helvetica", "normal");
    y += 6;
    for (const d of documents.slice(0, 40)) {
      pdf.text(`• ${slugToLabel(d.document_type)} — ${d.status}`, 14, y);
      y += 5;
      if (y > 280) {
        pdf.addPage();
        y = 16;
      }
    }

    pdf.save("noj-verification-summary.pdf");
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
      setMessage("Official report sent — email connector stub acknowledges dispatch.");
      return;
    }
    setMessage(json.error ?? "Could not finalize report.");
  }

  function renderCountersBar() {
    return (
      <div className="sticky top-0 z-30 mb-6 border-b border-zinc-800/80 bg-[#060608]/95 py-4 backdrop-blur-md">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { k: "Verified", v: docCounters.verified, cls: "text-semantic-success" },
            { k: "Review", v: docCounters.underReview, cls: "text-amber-200" },
            { k: "Action", v: docCounters.actionRequired, cls: "text-red-200" },
            { k: "Pending", v: docCounters.pending, cls: "text-zinc-300" }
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
              <h2 className="font-display text-xl font-light text-[#f4f4f6]">Documentation</h2>
              <p className="mt-2 max-w-xl text-sm text-zinc-500">
                Required materials are gated before submission; optional uploads strengthen reviewer context.
              </p>
              <Link href="/finprep" className="ds-btn-outline mt-4 inline-flex text-sm">
                Open FINPREP library
              </Link>
            </div>
            {paid ? (
              <div className="flex flex-wrap gap-2">
                <button type="button" className="ds-btn-outline px-4 text-xs" onClick={() => void loadDocuments()}>
                  Refresh list
                </button>
                <button
                  type="button"
                  className="ds-btn-primary px-4 text-xs disabled:opacity-40"
                  disabled={!hasRequired || currentPackage?.status === "under_review" || currentPackage?.status === "ready"}
                  onClick={() => void submitVerification()}
                >
                  Submit for verification
                </button>
              </div>
            ) : (
              <p className="max-w-xs text-xs text-zinc-500">
                Free Founder: documents are read-only here. Upgrade to upload, submit, and unlock NOJ scoring.
              </p>
            )}
          </div>

          {founderDocumentCategoryGroups.map((group) => (
            <div key={group.kind} className="rounded-2xl border border-white/8 bg-black/30 p-5">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">{group.heading}</h3>
              <p className="mt-1 text-xs text-zinc-600">{group.description}</p>
              <ul className="mt-4 space-y-4">
                {group.documents.map((def) => {
                  const row = latestBySlug.get(def.slug);
                  return (
                    <li
                      key={def.slug}
                      className="flex flex-col gap-3 border-b border-white/5 pb-4 last:border-0 last:pb-0 md:flex-row md:items-center md:justify-between"
                    >
                      <div>
                        <p className="text-sm text-[#f4f4f6]">{def.label}</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                              def.optional ? "border-zinc-600 text-zinc-500" : "border-semantic-success/50 text-semantic-success"
                            }`}
                          >
                            {def.optional ? "Optional" : "Required"}
                          </span>
                          {row ? (
                            <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${documentStatusBadgeClass(row.status)}`}>
                              {row.status.replaceAll("_", " ")}
                            </span>
                          ) : (
                            <span className="rounded-full border border-zinc-700 px-2 py-0.5 text-[10px] text-zinc-500">Not uploaded</span>
                          )}
                        </div>
                        {row?.admin_note ? (
                          <p className="mt-2 text-xs text-zinc-500">Admin note: {row.admin_note}</p>
                        ) : null}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {paid && row ? (
                          <button
                            type="button"
                            className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-zinc-400 hover:border-red-400/50 hover:text-red-200"
                            onClick={() => void deleteDoc(row)}
                          >
                            Remove latest
                          </button>
                        ) : null}
                        {paid ? (
                          <form onSubmit={(ev) => void uploadForSlug(ev, def.slug)} className="flex flex-wrap items-center gap-2">
                            <input name="file" type="file" className="max-w-[200px] text-xs text-zinc-400" required />
                            <button type="submit" className="rounded-lg border border-semantic-success/40 bg-semantic-success/10 px-3 py-1.5 text-xs font-medium text-semantic-success">
                              Upload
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
    if (!paid) return <UpgradePrompt title="Verification & NOJ Score" body="Upgrade to Verified Founder ($39/mo) for reviewer workflow and AI-assisted NOJ scoring." />;
    if (tabLocked("preverification")) return <LockedTabNotice />;

    const pendingReview = currentPackage?.status === "under_review";
    const noScoreYet = !nojScore?.id;

    if (pendingReview && noScoreYet) {
      return (
        <div className="space-y-4 rounded-2xl border border-white/10 bg-[#070708] p-8 text-center shadow-card">
          <p className="font-display text-xl text-[#f4f4f6]">Pre-verification in progress</p>
          <p className="mx-auto max-w-md text-sm text-zinc-500">
            Documents are locked for NOJ reviewer assignment. Administrators verify each artifact, then approve and
            generate your NOJ score.
          </p>
          <p className="text-xs text-zinc-600">Package status: {currentPackage?.status}</p>
        </div>
      );
    }

    if (!nojScore) {
      return (
        <div className="rounded-2xl border border-white/10 bg-[#070708] p-8 text-center shadow-card">
          <p className="text-sm text-zinc-500">Score not available yet — admin must approve and run NOJ generation.</p>
        </div>
      );
    }

    return (
      <div className="space-y-8 rounded-2xl border border-white/10 bg-[#070708] p-6 shadow-card">
        <div className="flex flex-col items-center gap-6 md:flex-row md:items-start md:justify-between">
          <div className="text-center md:text-left">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">Pre-verification results</p>
            <h2 className="font-display mt-2 text-2xl font-light text-[#f4f4f6]">NOJ institutional readiness</h2>
            <p className="mt-2 max-w-lg text-sm text-zinc-500">
              Model {nojScore.model ?? "claude-sonnet-4-20250514"} · Generated {nojScore.created_at?.slice(0, 10) ?? "—"}
            </p>
          </div>
          <Gauge value={nojScore.total_score} />
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {NOJ_SCORE_CATEGORY_KEYS.map((key) => {
            const slice = nojScore.category_scores?.[key];
            const sc = slice?.score ?? 0;
            return (
              <div key={key} className="rounded-xl border border-white/8 bg-black/30 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-[#f4f4f6]">{categoryTitle[key]}</p>
                  <span className="font-display text-lg text-semantic-success">{sc}</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-zinc-500">{slice?.summary ?? "—"}</p>
              </div>
            );
          })}
        </div>

        {nojScore.breakdown && typeof nojScore.breakdown === "object" ? (
          <div className="rounded-xl border border-white/8 bg-black/20 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">Executive narrative</p>
            <pre className="mt-3 overflow-auto text-xs text-zinc-400">{JSON.stringify(nojScore.breakdown, null, 2)}</pre>
          </div>
        ) : null}
      </div>
    );
  }

  function renderSummary() {
    if (!paid) return <LockedTabNotice paidOnly />;
    if (tabLocked("summary")) return <LockedTabNotice />;

    return (
      <div className="space-y-6 rounded-2xl border border-white/10 bg-[#070708] p-6 shadow-card">
        <div>
          <h2 className="font-display text-2xl font-light text-[#f4f4f6]">Verification summary report</h2>
          <p className="mt-2 text-sm text-zinc-500">
            Structured digest of your diligence package, reviewer notes, and NOJ scoring output.
          </p>
        </div>

        <section className="rounded-xl border border-white/8 bg-black/25 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500">Company snapshot</h3>
          <dl className="mt-3 grid gap-2 text-sm text-[#f4f4f6] md:grid-cols-2">
            <div>
              <dt className="text-zinc-500">Company</dt>
              <dd>{String(summaryPayload?.company_name ?? "—")}</dd>
            </div>
            <div>
              <dt className="text-zinc-500">Founder</dt>
              <dd>{String(summaryPayload?.founder_name ?? "—")}</dd>
            </div>
            <div>
              <dt className="text-zinc-500">Stage</dt>
              <dd>{String(summaryPayload?.current_stage ?? "—")}</dd>
            </div>
            <div>
              <dt className="text-zinc-500">Capital seeking</dt>
              <dd>{String(summaryPayload?.capital_seeking ?? "—")}</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-xl border border-white/8 bg-black/25 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500">Verification & documents</h3>
          <ul className="mt-3 space-y-2 text-sm text-zinc-400">
            {documents.length ? (
              documents.map((d) => (
                <li key={d.id}>
                  <span className="text-[#f4f4f6]">{slugToLabel(d.document_type)}</span> · {d.status}
                  {d.admin_note ? <span className="block text-xs text-zinc-500">Note: {d.admin_note}</span> : null}
                </li>
              ))
            ) : (
              <li>No documents on file.</li>
            )}
          </ul>
        </section>

        <section className="rounded-xl border border-white/8 bg-black/25 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500">NOJ score</h3>
          {nojScore ? (
            <div className="mt-3 flex flex-col items-start gap-4 md:flex-row md:items-center">
              <Gauge value={nojScore.total_score} />
              <p className="text-sm text-zinc-400">Institutional readiness composite from the latest approved model pass.</p>
            </div>
          ) : (
            <p className="mt-3 text-sm text-zinc-500">Awaiting scored output.</p>
          )}
        </section>

        <div className="flex flex-wrap gap-3">
          <button type="button" className="ds-btn-outline" onClick={() => void loadSummary()}>
            Refresh summary data
          </button>
          <button type="button" className="ds-btn-outline" onClick={() => void downloadPdf()}>
            Download PDF
          </button>
          <button
            type="button"
            className="ds-btn-primary px-5"
            disabled={Boolean(currentPackage?.official_report_sent_at)}
            onClick={() => void sendOfficialReport()}
          >
            {currentPackage?.official_report_sent_at ? "Report already sent" : "Send official report"}
          </button>
        </div>
        {currentPackage?.official_report_sent_at ? (
          <p className="text-xs text-semantic-success">
            Official report marked sent at {new Date(currentPackage.official_report_sent_at).toLocaleString()}.
          </p>
        ) : null}
      </div>
    );
  }

  function renderMarketplace() {
    if (!paid || !marketPaid) {
      return <UpgradePrompt title="Marketplace" body="Verified Founder unlocks investor matching and outbound package sends after the verification report is issued." />;
    }
    if (tabLocked("marketplace")) return <LockedTabNotice />;

    return (
      <div className="space-y-4">
        <p className="text-sm text-zinc-500">
          Distribution unlocks after your official verification report is sent. Match scores sort investors by thesis fit.
        </p>
        <FounderMarketplace planTier={planTier} />
      </div>
    );
  }

  return (
    <div className="space-y-8 bg-[#060608] pb-16 text-[#f4f4f6]">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-500">Founder workspace</p>
        <h1 className="font-display mt-2 text-3xl font-light tracking-tight md:text-4xl">Investment-ready package</h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-500">
          Four gated stages — documentation, pre-verification scoring, verification report, then marketplace distribution.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <select
          value={currentPackageId}
          onChange={(e) => setCurrentPackageId(e.target.value)}
          className="ds-input max-w-md text-sm"
        >
          <option value="">Select package</option>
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
          New package
        </button>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
        {(
          [
            ["documentation", "Documentation"],
            ["preverification", "Pre-verification"],
            ["summary", "Verification report"],
            ["marketplace", "Marketplace"]
          ] as const
        ).map(([id, label]) => {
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
              {label}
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
          <UpgradePrompt
            title="Unlock the full diligence workflow"
            body="Verified Founder ($39/mo) adds uploads, reviewer queueing, Claude-powered NOJ scoring, official reports, and marketplace distribution."
          />
        </div>
      ) : null}

      {message ? <p className="text-sm text-zinc-500">{message}</p> : null}
    </div>
  );
}
