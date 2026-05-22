"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AdminButton,
  AdminCard,
  AdminError,
  AdminSkeleton,
  useAdminToast
} from "@/components/admin/ui";

type Doc = {
  id: string;
  document_type: string;
  status: string;
  uploaded_at: string;
  admin_note?: string | null;
};

type Pkg = {
  id: string;
  founder_id: string;
  status: string;
  readiness_score: number;
  founder: { full_name?: string; company_name?: string } | null;
  documents: Doc[];
};

export function AdminDocumentsView() {
  const { toast } = useAdminToast();
  const [queue, setQueue] = useState<Pkg[]>([]);
  const [tab, setTab] = useState<"under_review" | "all">("under_review");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const scope = tab === "all" ? "all" : "under_review";
      const res = await fetch(`/api/admin/founder-review-queue?scope=${scope}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed");
      setQueue(json.data ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    void load();
  }, [load]);

  async function reviewDoc(docId: string, status: string, note?: string) {
    const res = await fetch("/api/admin/documents/review", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ document_id: docId, status, admin_note: note })
    });
    if (!res.ok) {
      toast("error", "Document update failed");
      return;
    }
    toast("success", `Document ${status}`);
    void load();
  }

  async function approvePackageWithNoj(packageId: string) {
    const approve = await fetch("/api/admin/packages/review", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ package_id: packageId, approve_all: true })
    });
    if (!approve.ok) {
      toast("error", "Failed to verify documents and mark package ready");
      return;
    }
    toast("success", "Generating NOJ score…");
    const gen = await fetch("/api/ai/noj-score", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ package_id: packageId })
    });
    if (!gen.ok) {
      toast("error", "NOJ score generation failed");
      return;
    }
    toast("success", "Package approved with NOJ score");
    void load();
  }

  async function rejectPackage(packageId: string) {
    const reason = window.prompt("Rejection reason for founder:");
    if (reason === null || !reason.trim()) return;
    const res = await fetch("/api/admin/packages/review", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ package_id: packageId, rejection_reason: reason.trim() })
    });
    if (!res.ok) {
      toast("error", "Reject failed");
      return;
    }
    toast("success", "Package returned to draft");
    void load();
  }

  const filtered =
    tab === "under_review" ? queue.filter((p) => p.status === "under_review") : queue;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-bold text-[#fafafa]">Document Review</h1>
        <p className="mt-1 text-sm text-[#a1a1aa]">Packages under review and document actions</p>
      </header>

      <div className="flex gap-2">
        {(["under_review", "all"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${
              tab === t ? "bg-white text-black" : "border border-[rgba(244,244,246,0.15)] text-[#a1a1aa]"
            }`}
          >
            {t === "under_review" ? "Under review" : "All packages"}
          </button>
        ))}
      </div>

      {loading ? (
        <AdminSkeleton rows={6} />
      ) : error ? (
        <AdminError message={error} onRetry={() => void load()} />
      ) : (
        <div className="space-y-4">
          {filtered.map((pkg) => (
            <AdminCard
              key={pkg.id}
              title={`${pkg.founder?.company_name ?? pkg.founder?.full_name ?? "Founder"} · ${pkg.status}`}
              action={
                <div className="flex gap-2">
                  <AdminButton onClick={() => void approvePackageWithNoj(pkg.id)}>Approve all + NOJ</AdminButton>
                  <AdminButton variant="danger" onClick={() => void rejectPackage(pkg.id)}>
                    Reject
                  </AdminButton>
                </div>
              }
            >
              <p className="mb-3 text-xs text-[#71717a]">Readiness {pkg.readiness_score}%</p>
              <ul className="space-y-2">
                {pkg.documents.map((d) => (
                  <li
                    key={d.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#0a0a0a] px-3 py-2 text-sm"
                  >
                    <span>
                      {d.document_type} ·{" "}
                      <span className="text-[#71717a]">
                        {new Date(d.uploaded_at).toLocaleDateString()}
                      </span>{" "}
                      · <span className="text-[#a1a1aa]">{d.status}</span>
                      {d.admin_note ? (
                        <span className="ml-2 text-[#71717a]">— {d.admin_note}</span>
                      ) : null}
                    </span>
                    <div className="flex gap-1">
                      <AdminButton variant="ghost" onClick={() => void reviewDoc(d.id, "under_review")}>
                        Under review
                      </AdminButton>
                      <AdminButton variant="ghost" onClick={() => void reviewDoc(d.id, "verified")}>
                        Verify
                      </AdminButton>
                      <AdminButton
                        variant="ghost"
                        onClick={() => {
                          const note = window.prompt("Action required note:");
                          if (note) void reviewDoc(d.id, "action_required", note);
                        }}
                      >
                        Action req.
                      </AdminButton>
                    </div>
                  </li>
                ))}
              </ul>
            </AdminCard>
          ))}
          {filtered.length === 0 ? (
            <p className="text-sm text-[#71717a]">No packages in this tab.</p>
          ) : null}
        </div>
      )}
    </div>
  );
}
