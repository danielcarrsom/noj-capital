"use client";

import { FormEvent, useState } from "react";

type FinprepResource = { id: string; title: string; category: string; published: boolean };
type ReviewDocument = {
  id: string;
  document_type: string;
  status: string;
  founder_id: string;
  uploaded_at?: string | null;
};
type ReviewQueueDoc = {
  id: string;
  package_id: string;
  document_type: string;
  status: string;
  uploaded_at?: string | null;
  admin_note?: string | null;
};
type ReviewQueuePkg = {
  id: string;
  founder_id: string;
  status: string;
  readiness_score: number;
  founder: Record<string, unknown> | null;
  documents: ReviewQueueDoc[];
};
type ReviewPackage = { id: string; founder_id: string; status: string; readiness_score: number };
type Profile = { id: string; role: string; plan_tier: string };
type AdminScope = { user_id: string; scopes: string[] };
type Audit = { id: string; action: string; target_type: string; target_id: string | null };
type Analytics = {
  pipeline: {
    founders: number;
    investors: number;
    total_packages: number;
    active_packages: number;
    ready_packages: number;
    shared_packages: number;
    high_readiness_packages: number;
  };
  review: {
    total_documents: number;
    under_review_documents: number;
    action_required_documents: number;
    avg_review_age_hours: number;
    sla_buckets: { lt24h: number; h24to72: number; gt72h: number };
  };
  conversion: {
    sent_shares: number;
    viewed_shares: number;
    interested_shares: number;
    share_view_rate: number;
    interest_rate: number;
  };
  billing: {
    completed_payments: number;
    one_time_revenue_cents: number;
    mrr_cents: number;
    plans: {
      free_founder: number;
      verified_founder: number;
      free_investor: number;
      investor_pro: number;
      institutional: number;
      unset: number;
    };
  };
  trend_14d: Array<{ date: string; interactions: number; shares: number }>;
};

export function AdminConsole() {
  const [resources, setResources] = useState<FinprepResource[]>([]);
  const [documents, setDocuments] = useState<ReviewDocument[]>([]);
  const [packages, setPackages] = useState<ReviewPackage[]>([]);
  const [users, setUsers] = useState<Profile[]>([]);
  const [scopes, setScopes] = useState<AdminScope[]>([]);
  const [auditLogs, setAuditLogs] = useState<Audit[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [auditActionFilter, setAuditActionFilter] = useState("");
  const [auditTargetFilter, setAuditTargetFilter] = useState("");
  const [auditActorFilter, setAuditActorFilter] = useState("");
  const [bulkDocumentIds, setBulkDocumentIds] = useState("");
  const [bulkPackageIds, setBulkPackageIds] = useState("");
  const [scopeUserId, setScopeUserId] = useState("");
  const [scopeText, setScopeText] = useState("review_admin");
  const [reviewQueue, setReviewQueue] = useState<ReviewQueuePkg[]>([]);
  const [docNotes, setDocNotes] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");

  async function loadReviewQueue() {
    const res = await fetch("/api/admin/founder-review-queue");
    const json = await res.json();
    setReviewQueue(json.data ?? []);
    setMessage("Loaded founder review queue.");
  }

  async function approvePackageWithNoj(packageId: string) {
    const approve = await fetch("/api/admin/packages/review", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ package_id: packageId, approve_all: true })
    });
    if (!approve.ok) {
      setMessage("Failed to verify all documents and mark package ready.");
      return;
    }
    setMessage("Generating NOJ score…");
    const gen = await fetch("/api/ai/noj-score", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ package_id: packageId })
    });
    const genJson = await gen.json().catch(() => ({}));
    if (!gen.ok) {
      setMessage(genJson.error ?? `NOJ score failed: ${gen.status}`);
      return;
    }
    setMessage(`NOJ score ${genJson.data?.total_score ?? "saved"} — package marked ready.`);
    await loadReviewQueue();
    await loadAll();
  }

  async function rejectFounderPackage(packageId: string) {
    const reason = window.prompt("Reject and return to draft — reason for founder");
    if (reason === null || !reason.trim()) return;
    const res = await fetch("/api/admin/packages/review", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        package_id: packageId,
        rejection_reason: reason.trim()
      })
    });
    setMessage(
      res.ok
        ? `Package ${packageId.slice(0, 8)} returned to draft: ${reason.trim()}`
        : "Failed to reject package."
    );
    if (res.ok) {
      await loadReviewQueue();
      await loadAll();
    }
  }

  async function loadAll() {
    const [r, d, p, u, s, a, metrics] = await Promise.all([
      fetch("/api/admin/finprep/resources").then((x) => x.json()),
      fetch("/api/admin/documents/review").then((x) => x.json()),
      fetch("/api/admin/packages/review").then((x) => x.json()),
      fetch("/api/admin/users").then((x) => x.json()),
      fetch("/api/admin/scopes").then((x) => x.json()),
      fetch("/api/admin/audit").then((x) => x.json()),
      fetch("/api/admin/analytics").then((x) => x.json())
    ]);
    setResources(r.data ?? []);
    const reviewPkgs = (d.data ?? []) as ReviewQueuePkg[];
    setDocuments(
      reviewPkgs.flatMap((pkg) =>
        (pkg.documents ?? []).map((doc) => ({
          id: doc.id,
          document_type: doc.document_type,
          status: doc.status,
          founder_id: pkg.founder_id,
          uploaded_at: doc.uploaded_at
        }))
      )
    );
    setPackages(p.data ?? []);
    setUsers(u.data ?? []);
    setScopes(s.data ?? []);
    setAuditLogs(a.data ?? []);
    setAnalytics(metrics.data ?? null);
  }

  async function loadAuditFiltered() {
    const params = new URLSearchParams();
    if (auditActionFilter) params.set("action", auditActionFilter);
    if (auditTargetFilter) params.set("target_type", auditTargetFilter);
    if (auditActorFilter) params.set("actor_user_id", auditActorFilter);
    const q = params.toString();
    const res = await fetch(`/api/admin/audit${q ? `?${q}` : ""}`);
    const json = await res.json();
    setAuditLogs(json.data ?? []);
    setMessage("Applied audit filters.");
  }

  function exportAuditCsv() {
    const params = new URLSearchParams();
    if (auditActionFilter) params.set("action", auditActionFilter);
    if (auditTargetFilter) params.set("target_type", auditTargetFilter);
    if (auditActorFilter) params.set("actor_user_id", auditActorFilter);
    const q = params.toString();
    window.open(`/api/admin/audit/export${q ? `?${q}` : ""}`, "_blank");
  }

  async function addResource(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = {
      category: String(fd.get("category") ?? ""),
      title: String(fd.get("title") ?? ""),
      description: String(fd.get("description") ?? ""),
      content_link: String(fd.get("content_link") ?? ""),
      difficulty: String(fd.get("difficulty") ?? "beginner"),
      resource_type: String(fd.get("resource_type") ?? "article"),
      tags: String(fd.get("tags") ?? "")
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean),
      published: true
    };
    const res = await fetch("/api/admin/finprep/resources", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      setMessage("FINPREP resource created.");
      await loadAll();
      e.currentTarget.reset();
    } else {
      setMessage("Failed to create resource.");
    }
  }

  async function patchDocument(documentId: string, status: string, admin_note?: string) {
    const body: Record<string, unknown> = { document_id: documentId, status };
    if (admin_note !== undefined) body.admin_note = admin_note;
    const res = await fetch("/api/admin/documents/review", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    setMessage(res.ok ? "Document status updated." : "Failed to update document.");
    if (res.ok) await loadAll();
  }

  async function patchPackage(packageId: string, status: string) {
    const res = await fetch("/api/admin/packages/review", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ package_id: packageId, status })
    });
    setMessage(res.ok ? "Package status updated." : "Failed to update package.");
    if (res.ok) await loadAll();
  }

  async function patchUser(userId: string, role: string, plan_tier: string) {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: userId, role, plan_tier })
    });
    setMessage(res.ok ? "User profile updated." : "Failed to update user.");
    if (res.ok) await loadAll();
  }

  async function patchScopes(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsedScopes = scopeText
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);
    const res = await fetch("/api/admin/scopes", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: scopeUserId, scopes: parsedScopes })
    });
    setMessage(res.ok ? "Admin scopes updated." : "Failed to update admin scopes.");
    if (res.ok) {
      setScopeUserId("");
      await loadAll();
    }
  }

  async function bulkPatchDocuments(status: string) {
    const document_ids = bulkDocumentIds
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);
    if (document_ids.length === 0) return setMessage("Add document IDs for bulk update.");
    const res = await fetch("/api/admin/documents/review/bulk", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ document_ids, status })
    });
    setMessage(res.ok ? "Bulk document update applied." : "Bulk document update failed.");
    if (res.ok) await loadAll();
  }

  async function bulkPatchPackages(status: string) {
    const package_ids = bulkPackageIds
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);
    if (package_ids.length === 0) return setMessage("Add package IDs for bulk update.");
    const res = await fetch("/api/admin/packages/review/bulk", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ package_ids, status })
    });
    setMessage(res.ok ? "Bulk package update applied." : "Bulk package update failed.");
    if (res.ok) await loadAll();
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-hairline bg-surface-card shadow-card p-4">
        <button className="rounded border border-hairline-strong px-3 py-2" onClick={loadAll}>
          Load Admin Data
        </button>
        <button className="ml-2 rounded border border-hairline-strong px-3 py-2" onClick={loadReviewQueue}>
          Load founder review queue
        </button>
        <p className="mt-3 text-xs text-ink-muted-soft">
          NOJ operations escalation: <span className="text-ink-body">danielcarrsom@gmail.com</span>
        </p>
      </div>

      <div className="rounded-2xl border border-hairline bg-surface-card shadow-card p-4">
        <h2 className="mb-2 text-lg font-semibold">Document reviews — under review</h2>
        <p className="mb-4 text-sm text-ink-body">
          Founders who submitted documentation. Update statuses, attach admin notes, reject with context, then approve &amp;
          generate the Claude NOJ score before the package advances to Ready.
        </p>
        <div className="space-y-6">
          {reviewQueue.map((pkg) => (
            <div key={pkg.id} className="rounded-xl border border-hairline-strong p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-ink">
                    {String(pkg.founder?.company_name ?? "Unknown company")}
                  </p>
                  <p className="text-xs text-ink-muted">
                    Founder {String(pkg.founder?.full_name ?? "—")} · Package{" "}
                    <span className="font-mono">{pkg.id.slice(0, 8)}</span>
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    className="rounded border border-semantic-success/40 bg-semantic-success/15 px-3 py-2 text-sm text-semantic-success"
                    onClick={() => void approvePackageWithNoj(pkg.id)}
                  >
                    Approve &amp; Generate NOJ score
                  </button>
                  <button
                    className="rounded border border-hairline-strong px-3 py-2 text-sm"
                    onClick={() => void rejectFounderPackage(pkg.id)}
                  >
                    Reject (draft + reason)
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-3 border-t border-hairline pt-4">
                {pkg.documents.map((doc) => (
                  <div key={doc.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-hairline p-3 text-sm">
                    <span className="min-w-[120px] flex-1 font-mono text-xs">{doc.document_type}</span>
                    <span className="text-ink-muted-soft text-xs">
                      {doc.uploaded_at ? new Date(doc.uploaded_at).toLocaleString() : "—"}
                    </span>
                    <span className="text-ink-muted">{doc.status}</span>
                    <input
                      className="min-w-[200px] flex-1 rounded border border-hairline-strong bg-transparent p-2 text-xs"
                      placeholder="Admin note"
                      value={
                        docNotes[doc.id] !== undefined ? docNotes[doc.id] : (doc.admin_note ?? "").toString()
                      }
                      onChange={(e) => setDocNotes((prev) => ({ ...prev, [doc.id]: e.target.value }))}
                    />
                    <button
                      className="rounded border border-hairline-strong px-2 py-1 text-xs"
                      onClick={() =>
                        void patchDocument(doc.id, doc.status, docNotes[doc.id] ?? doc.admin_note ?? "")
                      }
                    >
                      Save note
                    </button>
                    <button className="rounded border border-hairline-strong px-2 py-1 text-xs" onClick={() => void patchDocument(doc.id, "under_review")}>
                      Under Review
                    </button>
                    <button className="rounded border border-hairline-strong px-2 py-1 text-xs" onClick={() => void patchDocument(doc.id, "verified")}>
                      Verify
                    </button>
                    <button className="rounded border border-hairline-strong px-2 py-1 text-xs" onClick={() => void patchDocument(doc.id, "action_required")}>
                      Action Req.
                    </button>
                  </div>
                ))}
                {!pkg.documents.length ? <p className="text-sm text-ink-muted">No documents uploaded.</p> : null}
              </div>
            </div>
          ))}
          {!reviewQueue.length ? (
            <p className="text-sm text-ink-muted-soft">
              Queue empty — tap &quot;Load founder review queue&quot; after founders submit verification.
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-hairline bg-surface-card shadow-card p-4">
          <h2 className="mb-2 text-lg font-semibold">Pipeline Analytics</h2>
          {analytics ? (
            <div className="space-y-1 text-sm text-ink-body">
              <p>Founders: {analytics.pipeline.founders}</p>
              <p>Investors: {analytics.pipeline.investors}</p>
              <p>Total packages: {analytics.pipeline.total_packages}</p>
              <p>Ready/shared packages: {analytics.pipeline.ready_packages}</p>
              <p>High-readiness (80+): {analytics.pipeline.high_readiness_packages}</p>
            </div>
          ) : (
            <p className="text-sm text-ink-muted-soft">Load data to view analytics.</p>
          )}
        </div>
        <div className="rounded-2xl border border-hairline bg-surface-card shadow-card p-4">
          <h2 className="mb-2 text-lg font-semibold">Review SLA</h2>
          {analytics ? (
            <div className="space-y-1 text-sm text-ink-body">
              <p>Under review docs: {analytics.review.under_review_documents}</p>
              <p>Action required docs: {analytics.review.action_required_documents}</p>
              <p>Avg review age (hours): {analytics.review.avg_review_age_hours}</p>
              <p>
                SLA buckets: &lt;24h {analytics.review.sla_buckets.lt24h} | 24-72h{" "}
                {analytics.review.sla_buckets.h24to72} | &gt;72h{" "}
                {analytics.review.sla_buckets.gt72h}
              </p>
            </div>
          ) : (
            <p className="text-sm text-ink-muted-soft">Load data to view analytics.</p>
          )}
        </div>
        <div className="rounded-2xl border border-hairline bg-surface-card shadow-card p-4">
          <h2 className="mb-2 text-lg font-semibold">Conversion</h2>
          {analytics ? (
            <div className="space-y-1 text-sm text-ink-body">
              <p>Sent shares: {analytics.conversion.sent_shares}</p>
              <p>Viewed shares: {analytics.conversion.viewed_shares}</p>
              <p>Interested shares: {analytics.conversion.interested_shares}</p>
              <p>View rate: {analytics.conversion.share_view_rate}%</p>
              <p>Interest rate: {analytics.conversion.interest_rate}%</p>
            </div>
          ) : (
            <p className="text-sm text-ink-muted-soft">Load data to view analytics.</p>
          )}
        </div>
        <div className="rounded-2xl border border-hairline bg-surface-card shadow-card p-4">
          <h2 className="mb-2 text-lg font-semibold">Billing Metrics</h2>
          {analytics ? (
            <div className="space-y-1 text-sm text-ink-body">
              <p>Completed payments: {analytics.billing.completed_payments}</p>
              <p>One-time revenue: ${(analytics.billing.one_time_revenue_cents / 100).toFixed(2)}</p>
              <p>MRR: ${(analytics.billing.mrr_cents / 100).toFixed(2)}</p>
              <p>
                Plans: Free founder {analytics.billing.plans.free_founder} · Verified{" "}
                {analytics.billing.plans.verified_founder} · Free investor {analytics.billing.plans.free_investor} · Pro{" "}
                {analytics.billing.plans.investor_pro} · Institutional {analytics.billing.plans.institutional} · Unset{" "}
                {analytics.billing.plans.unset}
              </p>
            </div>
          ) : (
            <p className="text-sm text-ink-muted-soft">Load data to view analytics.</p>
          )}
        </div>
      </div>

      <form onSubmit={addResource} className="grid gap-2 rounded-2xl border border-hairline bg-surface-card shadow-card p-4 md:grid-cols-2">
        <h2 className="md:col-span-2 text-lg font-semibold">FINPREP Resource CRUD</h2>
        <input name="category" placeholder="Category" className="rounded border border-hairline-strong bg-transparent p-2" required />
        <input name="title" placeholder="Title" className="rounded border border-hairline-strong bg-transparent p-2" required />
        <input name="content_link" placeholder="Content URL" className="rounded border border-hairline-strong bg-transparent p-2" required />
        <input name="difficulty" placeholder="Difficulty" className="rounded border border-hairline-strong bg-transparent p-2" />
        <input name="resource_type" placeholder="article or video" className="rounded border border-hairline-strong bg-transparent p-2" />
        <input name="tags" placeholder="tag1, tag2" className="rounded border border-hairline-strong bg-transparent p-2" />
        <textarea name="description" placeholder="Description" className="rounded border border-hairline-strong bg-transparent p-2 md:col-span-2" />
        <button type="submit" className="ds-btn-primary md:col-span-2">
          Create Resource
        </button>
        <div className="md:col-span-2 text-xs text-ink-muted">
          Existing resources: {resources.length}
        </div>
      </form>

      <div className="rounded-2xl border border-hairline bg-surface-card shadow-card p-4">
        <h2 className="mb-2 text-lg font-semibold">Document Review Queue</h2>
        <div className="mb-3 space-y-2">
          <input
            value={bulkDocumentIds}
            onChange={(e) => setBulkDocumentIds(e.target.value)}
            placeholder="Bulk document IDs (comma separated UUIDs)"
            className="w-full rounded border border-hairline-strong bg-transparent p-2 text-sm"
          />
          <div className="flex gap-2">
            <button className="rounded border border-hairline-strong px-2 py-1" onClick={() => bulkPatchDocuments("under_review")}>Bulk Under Review</button>
            <button className="rounded border border-hairline-strong px-2 py-1" onClick={() => bulkPatchDocuments("verified")}>Bulk Verify</button>
            <button className="rounded border border-hairline-strong px-2 py-1" onClick={() => bulkPatchDocuments("action_required")}>Bulk Action Required</button>
          </div>
        </div>
        <div className="space-y-2 text-sm">
          {documents.slice(0, 20).map((doc) => (
            <div key={doc.id} className="flex flex-wrap items-center gap-2 rounded border border-hairline-strong p-2">
              <span>{doc.document_type}</span>
              <span className="text-ink-muted-soft text-xs">
                {doc.uploaded_at ? new Date(doc.uploaded_at).toLocaleString() : "—"}
              </span>
              <span className="text-ink-muted">{doc.status}</span>
              <button className="rounded border border-hairline-strong px-2 py-1" onClick={() => patchDocument(doc.id, "under_review")}>Under Review</button>
              <button className="rounded border border-hairline-strong px-2 py-1" onClick={() => patchDocument(doc.id, "verified")}>Verify</button>
              <button className="rounded border border-hairline-strong px-2 py-1" onClick={() => patchDocument(doc.id, "action_required")}>Action Required</button>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-hairline bg-surface-card shadow-card p-4">
        <h2 className="mb-2 text-lg font-semibold">Package Review Queue</h2>
        <div className="mb-3 space-y-2">
          <input
            value={bulkPackageIds}
            onChange={(e) => setBulkPackageIds(e.target.value)}
            placeholder="Bulk package IDs (comma separated UUIDs)"
            className="w-full rounded border border-hairline-strong bg-transparent p-2 text-sm"
          />
          <div className="flex gap-2">
            <button className="rounded border border-hairline-strong px-2 py-1" onClick={() => bulkPatchPackages("under_review")}>Bulk Under Review</button>
            <button className="rounded border border-hairline-strong px-2 py-1" onClick={() => bulkPatchPackages("ready")}>Bulk Ready</button>
            <button className="rounded border border-hairline-strong px-2 py-1" onClick={() => bulkPatchPackages("shared")}>Bulk Shared</button>
          </div>
        </div>
        <div className="space-y-2 text-sm">
          {packages.slice(0, 20).map((pkg) => (
            <div key={pkg.id} className="flex flex-wrap items-center gap-2 rounded border border-hairline-strong p-2">
              <span>{pkg.id.slice(0, 8)}</span>
              <span className="text-ink-muted">{pkg.status}</span>
              <span className="text-ink-muted-soft">score {pkg.readiness_score}</span>
              <button className="rounded border border-hairline-strong px-2 py-1" onClick={() => patchPackage(pkg.id, "under_review")}>Under Review</button>
              <button className="rounded border border-hairline-strong px-2 py-1" onClick={() => patchPackage(pkg.id, "ready")}>Ready</button>
              <button className="rounded border border-hairline-strong px-2 py-1" onClick={() => patchPackage(pkg.id, "shared")}>Shared</button>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-hairline bg-surface-card shadow-card p-4">
        <h2 className="mb-2 text-lg font-semibold">User Role/Plan Moderation</h2>
        <div className="space-y-2 text-sm">
          {users.slice(0, 20).map((u) => (
            <div key={u.id} className="flex flex-wrap items-center gap-2 rounded border border-hairline-strong p-2">
              <span>{u.id.slice(0, 8)}</span>
              <select
                defaultValue={u.role}
                className="rounded border border-hairline-strong bg-transparent p-1"
                onChange={(e) => patchUser(u.id, e.target.value, u.plan_tier)}
              >
                <option value="founder">founder</option>
                <option value="investor">investor</option>
                <option value="admin">admin</option>
              </select>
              <select
                defaultValue={u.plan_tier}
                className="rounded border border-hairline-strong bg-transparent p-1"
                onChange={(e) => patchUser(u.id, u.role, e.target.value)}
              >
                <option value="free_founder">free_founder</option>
                <option value="verified_founder">verified_founder</option>
                <option value="free_investor">free_investor</option>
                <option value="investor_pro">investor_pro</option>
                <option value="institutional">institutional</option>
              </select>
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={patchScopes} className="rounded-2xl border border-hairline bg-surface-card shadow-card p-4 space-y-2">
        <h2 className="text-lg font-semibold">Scoped Admin Permissions</h2>
        <input
          value={scopeUserId}
          onChange={(e) => setScopeUserId(e.target.value)}
          placeholder="Admin user UUID"
          className="w-full rounded border border-hairline-strong bg-transparent p-2"
          required
        />
        <input
          value={scopeText}
          onChange={(e) => setScopeText(e.target.value)}
          placeholder="Scopes: super_admin, content_admin, review_admin, user_admin, billing_admin"
          className="w-full rounded border border-hairline-strong bg-transparent p-2"
          required
        />
        <button className="rounded border border-hairline-strong px-3 py-2">Update Scopes</button>
        <div className="text-xs text-ink-muted-soft">Configured scope rows: {scopes.length}</div>
      </form>

      <div className="rounded-2xl border border-hairline bg-surface-card shadow-card p-4">
        <h2 className="mb-2 text-lg font-semibold">Admin Audit History</h2>
        <div className="mb-3 grid gap-2 md:grid-cols-4">
          <input
            value={auditActionFilter}
            onChange={(e) => setAuditActionFilter(e.target.value)}
            placeholder="Filter action"
            className="rounded border border-hairline-strong bg-transparent p-2 text-sm"
          />
          <input
            value={auditTargetFilter}
            onChange={(e) => setAuditTargetFilter(e.target.value)}
            placeholder="Filter target_type"
            className="rounded border border-hairline-strong bg-transparent p-2 text-sm"
          />
          <input
            value={auditActorFilter}
            onChange={(e) => setAuditActorFilter(e.target.value)}
            placeholder="Filter actor_user_id"
            className="rounded border border-hairline-strong bg-transparent p-2 text-sm"
          />
          <div className="flex gap-2">
            <button className="rounded border border-hairline-strong px-2 py-1" onClick={loadAuditFiltered}>
              Apply
            </button>
            <button className="rounded border border-hairline-strong px-2 py-1" onClick={exportAuditCsv}>
              Export CSV
            </button>
          </div>
        </div>
        <div className="space-y-2 text-sm">
          {auditLogs.slice(0, 30).map((log) => (
            <p key={log.id}>
              {log.action} - {log.target_type} {log.target_id ? `(${log.target_id})` : ""}
            </p>
          ))}
        </div>
      </div>

      {message ? <p className="text-sm text-ink-muted">{message}</p> : null}
    </div>
  );
}
