"use client";

import { useCallback, useEffect, useState } from "react";
import { adminFetch } from "@/hooks/use-admin-api";
import { AdminButton, AdminCard, AdminError, AdminSkeleton, useAdminToast } from "@/components/admin/ui";

type ReviewQueuePkg = {
  id: string;
  founder_id: string;
  status: string;
  readiness_score: number;
  founder: { full_name?: string; company_name?: string } | null;
  documents: {
    id: string;
    document_type: string;
    status: string;
    uploaded_at?: string | null;
    admin_note?: string | null;
  }[];
};

export function DocumentsPanel() {
  const { toast } = useAdminToast();
  const [queue, setQueue] = useState<ReviewQueuePkg[]>([]);
  const [tab, setTab] = useState<"under_review" | "all">("under_review");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const scope = tab === "all" ? "all" : "under_review";
    const { data, error: err } = await adminFetch<ReviewQueuePkg[]>(
      `/api/admin/founder-review-queue?scope=${scope}`
    );
    if (err) setError(err);
    else setQueue(data ?? []);
    setLoading(false);
  }, [tab]);

  useEffect(() => {
    void load();
  }, [load]);

  async function patchDoc(id: string, status: string, admin_note?: string) {
    const { error: err } = await adminFetch("/api/admin/documents/review", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ document_id: id, status, admin_note })
    });
    if (err) toast("error", err);
    else {
      toast("success", "Document updated");
      await load();
    }
  }

  async function approveWithNoj(packageId: string) {
    const approve = await adminFetch("/api/admin/packages/review", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ package_id: packageId, approve_all: true })
    });
    if (approve.error) {
      toast("error", approve.error);
      return;
    }
    const gen = await fetch("/api/ai/noj-score", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ package_id: packageId })
    });
    const genJson = await gen.json().catch(() => ({}));
    if (!gen.ok) {
      toast("error", genJson.error ?? "NOJ score failed");
      return;
    }
    toast("success", `NOJ score ${genJson.data?.total_score ?? "saved"} — package ready`);
    await load();
  }

  function formatUploadedAt(value?: string | null) {
    if (!value) return "—";
    return new Date(value).toLocaleString();
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#fafafa]">Document Review</h1>
      <div className="flex gap-2">
        {(["under_review", "all"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-full px-4 py-1.5 text-sm ${tab === t ? "bg-white text-black" : "border border-[rgba(244,244,246,0.15)] text-[#a1a1aa]"}`}
          >
            {t === "under_review" ? "Under review" : "All packages"}
          </button>
        ))}
      </div>
      {loading ? <AdminSkeleton rows={5} /> : null}
      {error ? <AdminError message={error} onRetry={load} /> : null}
      {(tab === "under_review" ? queue.filter((p) => p.status === "under_review") : queue).map((pkg) => (
        <AdminCard key={pkg.id} title={pkg.founder?.company_name ?? "Package"}>
          <p className="mb-3 text-xs text-[#71717a]">
            {pkg.founder?.full_name} · readiness {pkg.readiness_score} · {pkg.status}
          </p>
          <div className="space-y-2">
            {pkg.documents.map((doc) => (
              <div
                key={doc.id}
                className="flex flex-wrap items-center gap-2 rounded-lg border border-[rgba(244,244,246,0.08)] p-3 text-sm"
              >
                <span className="font-mono text-xs">{doc.document_type}</span>
                <span className="text-[#71717a]">{formatUploadedAt(doc.uploaded_at)}</span>
                <span className="text-[#a1a1aa]">{doc.status}</span>
                {doc.admin_note ? <span className="text-xs text-[#71717a]">{doc.admin_note}</span> : null}
                <AdminButton variant="ghost" onClick={() => void patchDoc(doc.id, "under_review")}>
                  Under review
                </AdminButton>
                <AdminButton variant="ghost" onClick={() => void patchDoc(doc.id, "verified")}>
                  Verify
                </AdminButton>
                <AdminButton variant="ghost" onClick={() => void patchDoc(doc.id, "action_required")}>
                  Action req.
                </AdminButton>
              </div>
            ))}
          </div>
          <div className="mt-4 flex gap-2">
            <AdminButton onClick={() => void approveWithNoj(pkg.id)}>Approve all + NOJ score</AdminButton>
            <AdminButton
              variant="danger"
              onClick={() => {
                const reason = window.prompt("Reject reason");
                if (reason === null || !reason.trim()) return;
                void adminFetch("/api/admin/packages/review", {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    package_id: pkg.id,
                    rejection_reason: reason.trim()
                  })
                }).then(() => load());
              }}
            >
              Reject
            </AdminButton>
          </div>
        </AdminCard>
      ))}
      {!loading && !queue.length ? <p className="text-sm text-[#71717a]">Queue empty.</p> : null}
    </div>
  );
}
