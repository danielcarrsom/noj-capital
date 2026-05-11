"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type Founder = {
  company_name?: string | null;
  industry?: string | null;
  operation_region?: string | null;
  current_stage?: string | null;
  capital_seeking?: number | null;
};

type DealFlow = {
  shares: Array<{
    id: string;
    package_id: string;
    founder_id: string;
    status: string;
    sent_at: string;
  }>;
  matches: Array<{
    id: string;
    package_id: string | null;
    founder_id: string;
    status: string;
    match_score: number;
    created_at: string;
  }>;
  founders: Record<string, Founder>;
  packages: Record<
    string,
    {
      id: string;
      status: string;
      readiness_score?: number;
      updated_at: string;
    }
  >;
  access: "full" | "read_only";
};

export function InvestorDealBoard() {
  const [data, setData] = useState<DealFlow | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [preview, setPreview] = useState<unknown>(null);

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

  async function patchMatch(matchId: string, status: "interested" | "declined") {
    if (readOnly) return;
    setBusy(matchId + status);
    await fetch(`/api/marketplace/matches/${matchId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
    setBusy(null);
    await load();
  }

  async function patchShare(shareId: string, status: "interested" | "declined") {
    if (readOnly) return;
    setBusy(shareId + status);
    await fetch(`/api/investor/shares/${shareId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
    setBusy(null);
    await load();
  }

  async function openPreview(packageId: string) {
    if (readOnly) {
      setPreview({ upgrade: true, message: "Investor Pro unlocks AI summaries and full package previews." });
      return;
    }
    setBusy("pv" + packageId);
    const res = await fetch(`/api/investor/packages/${packageId}/overview`);
    const json = await res.json().catch(() => ({}));
    setBusy(null);
    if (res.ok) setPreview(json.data);
    else setPreview({ error: json.error ?? "No access" });
  }

  if (!data) {
    return <p className="text-sm text-ink-muted">{err ?? "Loading…"}</p>;
  }

  return (
    <div className="space-y-10">
      {readOnly ? (
        <div className="rounded-2xl border border-hairline bg-surface-card p-4 text-sm text-ink-body shadow-card">
          <p className="font-medium text-ink">Read-only deal flow</p>
          <p className="mt-2">
            You can review limited founder profiles and pipeline status.{" "}
            <Link href="/pricing" className="font-semibold text-ink-primary underline-offset-2 hover:underline">
              Investor Pro ($99/mo)
            </Link>{" "}
            unlocks direct actions, deep analytics, and full previews.
          </p>
        </div>
      ) : null}

      {preview ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-4 md:items-center">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-auto rounded-2xl border border-hairline bg-surface-card p-6 shadow-lift">
            <div className="flex items-start justify-between gap-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">Package preview</p>
              <button type="button" onClick={() => setPreview(null)} className="text-sm text-ink-muted hover:text-ink">
                Close
              </button>
            </div>
            <pre className="ds-pre mt-4 max-h-[60vh] overflow-y-auto">{JSON.stringify(preview, null, 2)}</pre>
          </div>
        </div>
      ) : null}

      <section>
        <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">Inbound packages</h2>
        <ul className="mt-4 space-y-4">
          {data.shares.length ? (
            data.shares.map((s) => {
              const f = data.founders[s.founder_id];
              const pkg = data.packages[s.package_id];
              return (
                <li key={s.id} className="rounded-2xl border border-hairline bg-surface-card p-5 shadow-card">
                  <p className="text-lg font-semibold text-ink">{f?.company_name ?? "Founder"}</p>
                  <p className="mt-1 text-sm text-ink-body">
                    {f?.industry ?? "—"} · {f?.operation_region ?? "—"} ·{" "}
                    {String(f?.current_stage ?? "").replaceAll("_", " ")}
                  </p>
                  <p className="mt-2 text-xs text-ink-muted">
                    {pkg?.readiness_score != null ? `Readiness ${pkg.readiness_score} · ` : ""}
                    Status {s.status} · Sent {new Date(s.sent_at).toLocaleDateString()}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busy !== null}
                      onClick={() => void openPreview(s.package_id)}
                      className="ds-btn-outline px-4 py-2 text-sm"
                    >
                      {readOnly ? "Preview (locked)" : "Review summary"}
                    </button>
                    <button
                      type="button"
                      disabled={busy !== null || readOnly}
                      onClick={() => void patchShare(s.id, "interested")}
                      className="ds-btn-primary px-4 py-2 text-sm disabled:opacity-40"
                    >
                      {busy === s.id + "interested" ? "…" : "Interested"}
                    </button>
                    <button
                      type="button"
                      disabled={busy !== null || readOnly}
                      onClick={() => void patchShare(s.id, "declined")}
                      className="ds-btn-outline px-4 py-2 text-sm disabled:opacity-40"
                    >
                      {busy === s.id + "declined" ? "…" : "Pass"}
                    </button>
                  </div>
                </li>
              );
            })
          ) : (
            <li className="text-sm text-ink-muted">No inbound packages yet.</li>
          )}
        </ul>
      </section>

      <section>
        <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">Marketplace matches</h2>
        <ul className="mt-4 space-y-4">
          {data.matches.length ? (
            data.matches.map((m) => {
              const f = data.founders[m.founder_id];
              const pkg = m.package_id ? data.packages[m.package_id] : undefined;
              return (
                <li key={m.id} className="rounded-2xl border border-hairline bg-surface-card p-5 shadow-card">
                  <p className="text-lg font-semibold text-ink">{f?.company_name ?? "Founder"}</p>
                  <p className="mt-1 text-sm text-ink-body">
                    Match score {m.match_score} · Pipeline status {m.status}
                    {pkg?.readiness_score != null ? ` · Package readiness ${pkg.readiness_score}` : ""}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {m.package_id ? (
                      <button
                        type="button"
                        disabled={busy !== null}
                        onClick={() => void openPreview(m.package_id!)}
                        className="ds-btn-outline px-4 py-2 text-sm"
                      >
                        {readOnly ? "Review package (locked)" : "Review package"}
                      </button>
                    ) : null}
                    <button
                      type="button"
                      disabled={busy !== null || readOnly}
                      onClick={() => void patchMatch(m.id, "interested")}
                      className="ds-btn-primary px-4 py-2 text-sm disabled:opacity-40"
                    >
                      {busy === m.id + "interested" ? "…" : "Connect"}
                    </button>
                    <button
                      type="button"
                      disabled={busy !== null || readOnly}
                      onClick={() => void patchMatch(m.id, "declined")}
                      className="ds-btn-outline px-4 py-2 text-sm disabled:opacity-40"
                    >
                      {busy === m.id + "declined" ? "…" : "Pass"}
                    </button>
                  </div>
                </li>
              );
            })
          ) : (
            <li className="text-sm text-ink-muted">No marketplace rows yet.</li>
          )}
        </ul>
      </section>
    </div>
  );
}
