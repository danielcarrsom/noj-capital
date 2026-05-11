"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { requiredDocumentTypes } from "@/lib/founder-constants";
import { canFounderAccessMarketplace, canFounderAccessScoring } from "@/lib/plans";
import type { PlanTier } from "@/lib/types";

type Pkg = { id: string; status: string; readiness_score: number };
type Doc = { id: string; document_type: string; status: string; storage_path: string };
type ScoreResultState = Record<string, unknown> | null;

const steps = [
  "1. Founder Application",
  "2. Document Upload",
  "3. NOJ Score",
  "4. Summary Report",
  "5. Distribution"
];

export function FounderPackageWorkspace({ planTier = "free_founder" }: { planTier?: PlanTier }) {
  const scoringPaid = canFounderAccessScoring(planTier);
  const marketPaid = canFounderAccessMarketplace(planTier);
  const [packages, setPackages] = useState<Pkg[]>([]);
  const [currentPackageId, setCurrentPackageId] = useState("");
  const [documents, setDocuments] = useState<Doc[]>([]);
  const [scoreResult, setScoreResult] = useState<ScoreResultState>(null);
  const [shareEmail, setShareEmail] = useState("");
  const [shareInvestorId, setShareInvestorId] = useState("");
  const [sharePermission, setSharePermission] = useState("documents_view");
  const [shareExpiresDays, setShareExpiresDays] = useState("");
  const [message, setMessage] = useState("");
  const [applicationComplete, setApplicationComplete] = useState(false);

  useEffect(() => {
    void loadPackages();
    void loadApplicationState();
  }, []);

  useEffect(() => {
    if (currentPackageId) {
      void loadDocuments();
    }
  }, [currentPackageId]);

  async function loadPackages() {
    const res = await fetch("/api/founder/packages");
    const json = await res.json();
    setPackages(json.data ?? []);
    if (!currentPackageId && json.data?.length) setCurrentPackageId(json.data[0].id);
  }

  async function createPackage() {
    const res = await fetch("/api/founder/packages", { method: "POST" });
    const json = await res.json();
    setPackages((prev) => [json.data, ...prev]);
    setCurrentPackageId(json.data.id);
    setMessage("New package created.");
  }

  async function saveApplication(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = Object.fromEntries(fd.entries());
    const res = await fetch("/api/founder/application", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    setApplicationComplete(res.ok);
    setMessage(res.ok ? "Founder application saved." : "Failed to save founder application.");
  }

  async function loadApplicationState() {
    const res = await fetch("/api/founder/application");
    const json = await res.json();
    const d = json?.data;
    const required = [
      d?.full_name,
      d?.country,
      d?.company_name,
      d?.industry,
      d?.operation_region,
      d?.year_founded,
      d?.business_description,
      d?.current_stage,
      d?.capital_seeking,
      d?.use_of_funds
    ];
    setApplicationComplete(required.every(Boolean));
  }

  async function loadDocuments() {
    if (!currentPackageId) return;
    const res = await fetch(`/api/founder/documents?packageId=${currentPackageId}`);
    const json = await res.json();
    setDocuments(json.data ?? []);
  }

  async function uploadDocument(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!currentPackageId) return setMessage("Create/select a package first.");
    const fd = new FormData(e.currentTarget);
    fd.set("packageId", currentPackageId);
    const res = await fetch("/api/founder/documents", { method: "POST", body: fd });
    if (res.ok) {
      await loadDocuments();
      setMessage("Document uploaded.");
      e.currentTarget.reset();
      return;
    }
    setMessage("Upload failed.");
  }

  async function calculateScore() {
    if (!currentPackageId) return setMessage("Create/select a package first.");
    const docsRes = await fetch(`/api/founder/documents?packageId=${currentPackageId}`);
    const docsJson = await docsRes.json();
    const docs: Doc[] = docsJson.data ?? [];
    setDocuments(docs);
    const uploadedTypes = docs.map((d) => d.document_type);
    const statuses = docs.map((d) => d.status);
    const profileRes = await fetch("/api/founder/application");
    const profileJson = await profileRes.json();

    const scoreRes = await fetch("/api/founder/readiness", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        requiredDocumentTypes,
        uploadedDocumentTypes: uploadedTypes,
        documentStatuses: statuses,
        application: {
          founderName: profileJson?.data?.full_name,
          email: "placeholder@noj.capital",
          country: profileJson?.data?.country,
          companyName: profileJson?.data?.company_name,
          industry: profileJson?.data?.industry,
          operationRegion: profileJson?.data?.operation_region,
          yearFounded: profileJson?.data?.year_founded,
          annualRevenue: Number(profileJson?.data?.annual_revenue ?? 0),
          employeeCount: Number(profileJson?.data?.employee_count ?? 0),
          businessDescription: profileJson?.data?.business_description,
          currentStage: profileJson?.data?.current_stage,
          capitalSeeking: Number(profileJson?.data?.capital_seeking ?? 0),
          useOfFunds: profileJson?.data?.use_of_funds,
          previousFundingRaised: Number(profileJson?.data?.previous_funding_raised ?? 0),
          phone: profileJson?.data?.phone ?? "",
          role: "Founder"
        }
      })
    });
    const scoreJson = await scoreRes.json();
    setScoreResult(scoreJson);

    await fetch(`/api/founder/packages/${currentPackageId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        readiness_score: scoreJson.score,
        issues: scoreJson.issues,
        warnings: scoreJson.warnings,
        verified: scoreJson.verified,
        next_steps: scoreJson.nextSteps
      })
    });
    await loadPackages();
    setMessage("Readiness score recalculated and saved.");
  }

  async function loadSummary() {
    if (!currentPackageId) return;
    const res = await fetch(`/api/founder/packages/${currentPackageId}/summary`);
    const json = await res.json();
    setScoreResult((prev) => ({ ...(prev ?? {}), summaryData: json.data }));
  }

  async function sendShare(e: FormEvent) {
    e.preventDefault();
    if (!currentPackageId || (!shareEmail.trim() && !shareInvestorId.trim())) return;
    const payload: Record<string, unknown> = {
      package_id: currentPackageId,
      permission: sharePermission
    };
    if (shareEmail.trim()) payload.recipient_email = shareEmail.trim();
    if (shareInvestorId.trim()) payload.investor_id = shareInvestorId.trim();
    const days = Number(shareExpiresDays);
    if (!Number.isNaN(days) && days > 0) payload.expires_in_days = days;

    const res = await fetch("/api/founder/shares", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      setMessage("Official package copy queued to send.");
      await transitionStatus("shared");
      return;
    }
    setMessage("Failed to create share.");
  }

  async function transitionStatus(target_status: "draft" | "under_review" | "ready" | "shared") {
    if (!currentPackageId) return;
    const res = await fetch(`/api/founder/packages/${currentPackageId}/transition`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target_status })
    });
    const json = await res.json();
    if (res.ok) {
      setMessage(`Package moved to ${target_status}.`);
      await loadPackages();
    } else {
      setMessage(json.error ?? "Transition failed.");
    }
  }

  async function recomputeMatches() {
    const res = await fetch("/api/marketplace/recompute", { method: "POST" });
    const json = await res.json();
    setMessage(res.ok ? `Marketplace matches refreshed (${json.created}).` : json.error);
  }

  const documentSummary = useMemo(() => {
    return {
      verified: documents.filter((d) => d.status === "verified").length,
      underReview: documents.filter((d) => d.status === "under_review").length,
      actionRequired: documents.filter((d) => d.status === "action_required").length,
      pending: documents.filter((d) => d.status === "pending").length
    };
  }, [documents]);

  const currentPackage = useMemo(
    () => packages.find((p) => p.id === currentPackageId),
    [packages, currentPackageId]
  );
  const hasRequiredDocs = useMemo(() => {
    const uploaded = new Set(documents.map((d) => d.document_type));
    return requiredDocumentTypes.every((docType) => uploaded.has(docType));
  }, [documents]);
  const canRunScore = Boolean(currentPackageId && applicationComplete && hasRequiredDocs);
  const canMoveUnderReview = Boolean(currentPackageId && applicationComplete && hasRequiredDocs);
  const canMoveReady = Boolean(
    currentPackageId &&
      currentPackage?.status === "under_review" &&
      Number(currentPackage?.readiness_score ?? 0) >= 70 &&
      documents.every((d) => d.status !== "action_required")
  );
  const canShare = Boolean(currentPackageId && currentPackage?.status === "ready");
  const canSubmitShare = Boolean(
    canShare && (shareEmail.trim().length > 0 || shareInvestorId.trim().length > 0)
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button className="ds-btn-primary" onClick={createPackage}>
          New Package
        </button>
        <button className="ds-btn-outline" onClick={loadPackages}>
          Refresh Packages
        </button>
        <select
          value={currentPackageId}
          onChange={(e) => setCurrentPackageId(e.target.value)}
          className="rounded border border-hairline-strong bg-transparent p-2"
        >
          <option value="">Select package</option>
          {packages.map((pkg) => (
            <option key={pkg.id} value={pkg.id}>
              {pkg.id.slice(0, 8)} - {pkg.status} - score {pkg.readiness_score}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-2xl border border-hairline bg-surface-card p-4 shadow-card">
        <p className="text-sm text-ink-muted">Workflow</p>
        <div className="mt-2 flex flex-wrap gap-2 text-xs">
          {steps.map((step) => (
            <span key={step} className="rounded border border-hairline-strong px-2 py-1">
              {step}
            </span>
          ))}
        </div>
        <p className="mt-2 text-xs text-ink-muted">
          Gates: Application {applicationComplete ? "complete" : "missing fields"} | Required docs{" "}
          {hasRequiredDocs ? "complete" : "incomplete"} | Package status{" "}
          {currentPackage?.status ?? "none"}
        </p>
      </div>

      <form onSubmit={saveApplication} className="grid gap-3 rounded-2xl border border-hairline bg-surface-card p-4 shadow-card md:grid-cols-2">
        <input name="full_name" placeholder="Founder full name" className="rounded border border-hairline-strong bg-transparent p-2" required />
        <input name="phone" placeholder="Phone number" className="rounded border border-hairline-strong bg-transparent p-2" />
        <input name="country" placeholder="Country" className="rounded border border-hairline-strong bg-transparent p-2" required />
        <input name="company_name" placeholder="Company name" className="rounded border border-hairline-strong bg-transparent p-2" required />
        <input name="roc_number" placeholder="ROC / registration number" className="rounded border border-hairline-strong bg-transparent p-2" />
        <input name="industry" placeholder="Industry" className="rounded border border-hairline-strong bg-transparent p-2" required />
        <input name="operation_region" placeholder="Region of operation" className="rounded border border-hairline-strong bg-transparent p-2" required />
        <input name="year_founded" type="number" placeholder="Year founded" className="rounded border border-hairline-strong bg-transparent p-2" required />
        <input name="annual_revenue" type="number" placeholder="Annual revenue" className="rounded border border-hairline-strong bg-transparent p-2" required />
        <input name="employee_count" type="number" placeholder="Employee count" className="rounded border border-hairline-strong bg-transparent p-2" required />
        <input name="website" placeholder="Website" className="rounded border border-hairline-strong bg-transparent p-2" />
        <input name="legal_entity_type" placeholder="Legal entity type" className="rounded border border-hairline-strong bg-transparent p-2" />
        <select name="current_stage" className="rounded border border-hairline-strong bg-transparent p-2" required>
          <option value="idea">Idea</option>
          <option value="pre_seed">Pre-Seed</option>
          <option value="seed">Seed</option>
          <option value="series_a">Series A</option>
          <option value="series_b_plus">Series B+</option>
        </select>
        <input name="capital_seeking" type="number" placeholder="Capital seeking" className="rounded border border-hairline-strong bg-transparent p-2" required />
        <input name="previous_funding_raised" type="number" placeholder="Previous funding raised" className="rounded border border-hairline-strong bg-transparent p-2" required />
        <textarea name="business_description" placeholder="Business description" className="rounded border border-hairline-strong bg-transparent p-2 md:col-span-2" required />
        <textarea name="use_of_funds" placeholder="Use of funds" className="rounded border border-hairline-strong bg-transparent p-2 md:col-span-2" required />
        <button className="ds-btn-primary md:col-span-2">Save Founder Application</button>
      </form>

      <div className="rounded-2xl border border-hairline bg-surface-card p-4 shadow-card">
        <p className="mb-3 text-sm text-ink-muted">
          Document summary: Verified {documentSummary.verified} | Under Review {documentSummary.underReview} | Action Required {documentSummary.actionRequired} | Pending {documentSummary.pending}
        </p>
        <form onSubmit={uploadDocument} className="flex flex-wrap gap-3">
          <select name="documentType" className="rounded border border-hairline-strong bg-transparent p-2" required>
            {requiredDocumentTypes.map((docType) => (
              <option key={docType} value={docType}>
                {docType}
              </option>
            ))}
          </select>
          <input name="file" type="file" className="rounded border border-hairline-strong p-2" required />
          <button className="ds-btn-outline">Upload Document</button>
          <button type="button" className="ds-btn-outline" onClick={loadDocuments}>
            Refresh Documents
          </button>
        </form>
      </div>

      {scoringPaid ? (
        <div className="space-y-3 rounded-2xl border border-hairline bg-surface-card p-4 shadow-card">
          <button
            className="ds-btn-primary disabled:cursor-not-allowed disabled:opacity-50"
            onClick={calculateScore}
            disabled={!canRunScore}
          >
            Recalculate NOJ Score
          </button>
          <button className="ml-2 ds-btn-outline" type="button" onClick={loadSummary}>
            Load Summary Report
          </button>
          {scoreResult ? (
            <pre className="overflow-auto rounded-xl border border-hairline bg-canvas-soft p-3 font-mono text-xs text-ink-body">
              {JSON.stringify(scoreResult, null, 2)}
            </pre>
          ) : null}
        </div>
      ) : (
        <div className="rounded-2xl border border-hairline bg-surface-card p-4 text-sm text-ink-body shadow-card">
          <p className="font-medium text-ink">Readiness score & verification</p>
          <p className="mt-2">
            Included with Verified Founder ($39/mo).{" "}
            <Link href="/pricing" className="font-semibold text-ink-primary underline-offset-2 hover:underline">
              View pricing
            </Link>
          </p>
        </div>
      )}

      {scoringPaid ? (
        <div className="space-y-3 rounded-2xl border border-hairline bg-surface-card p-4 shadow-card">
          <p className="text-sm text-ink-muted">Package Status Transitions</p>
          <div className="flex flex-wrap gap-2">
            <button
              className="rounded border border-hairline-strong px-3 py-2 disabled:opacity-50"
              disabled={!canMoveUnderReview}
              type="button"
              onClick={() => transitionStatus("under_review")}
            >
              Move to Under Review
            </button>
            <button
              className="rounded border border-hairline-strong px-3 py-2 disabled:opacity-50"
              disabled={!canMoveReady}
              type="button"
              onClick={() => transitionStatus("ready")}
            >
              Mark as Ready
            </button>
            <button
              className="rounded border border-hairline-strong px-3 py-2 disabled:opacity-50"
              disabled={!canShare}
              type="button"
              onClick={() => transitionStatus("shared")}
            >
              Mark as Shared
            </button>
          </div>
        </div>
      ) : null}

      {scoringPaid ? (
        <form onSubmit={sendShare} className="space-y-3 rounded-2xl border border-hairline bg-surface-card p-4 shadow-card">
          <p className="text-sm text-ink-muted">
            Share package — grant investor access (email and/or investor user UUID). Permissions control overview depth
            and signed document URLs.
          </p>
          <input
            value={shareEmail}
            onChange={(e) => setShareEmail(e.target.value)}
            type="email"
            placeholder="investor@fund.com (optional)"
            className="w-full rounded border border-hairline-strong bg-transparent p-2"
          />
          <input
            value={shareInvestorId}
            onChange={(e) => setShareInvestorId(e.target.value)}
            placeholder="Investor user UUID (optional)"
            className="w-full rounded border border-hairline-strong bg-transparent p-2 font-mono text-xs"
          />
          <select
            value={sharePermission}
            onChange={(e) => setSharePermission(e.target.value)}
            className="w-full rounded border border-hairline-strong bg-transparent p-2"
          >
            <option value="summary_only">Summary only</option>
            <option value="documents_view">Documents view (short-lived URLs)</option>
            <option value="documents_download">Documents download (longer URLs)</option>
          </select>
          <input
            value={shareExpiresDays}
            onChange={(e) => setShareExpiresDays(e.target.value)}
            type="number"
            min={1}
            placeholder="Expires in days (optional)"
            className="w-full rounded border border-hairline-strong bg-transparent p-2"
          />
          <button className="ds-btn-outline disabled:opacity-50" disabled={!canSubmitShare} type="submit">
            Send Official Copy / Grant Access
          </button>
        </form>
      ) : null}

      {marketPaid ? (
        <div className="rounded-2xl border border-hairline bg-surface-card p-4 shadow-card">
          <button type="button" className="ds-btn-outline" onClick={recomputeMatches}>
            Recompute Investor Matches
          </button>
        </div>
      ) : null}

      {message ? <p className="text-sm text-ink-muted">{message}</p> : null}
    </div>
  );
}
