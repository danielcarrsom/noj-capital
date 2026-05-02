"use client";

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
      readiness_score: number;
      updated_at: string;
    }
  >;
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

  async function patchMatch(matchId: string, status: "interested" | "declined") {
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
    setBusy("pv" + packageId);
    const res = await fetch(`/api/investor/packages/${packageId}/overview`);
    const json = await res.json().catch(() => ({}));
    setBusy(null);
    if (res.ok) setPreview(json.data);
    else setPreview({ error: json.error ?? "No access" });
  }

  if (!data) {
    return <p className="text-sm text-noj-dim">{err ?? "Loading…"}</p>;
  }

  return (
    <div className="space-y-10">
      {preview ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 md:items-center">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-auto rounded-2xl border border-noj-line bg-noj-black p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <p className="font-[family-name:var(--font-dm-mono)] text-xs uppercase tracking-widest text-noj-dim">Package preview</p>
              <button type="button" onClick={() => setPreview(null)} className="font-[family-name:var(--font-dm-mono)] text-sm text-noj-white">
                Close
              </button>
            </div>
            <pre className="mt-4 max-h-[60vh] overflow-auto rounded-lg bg-noj-white/5 p-4 text-xs text-noj-white/90">
              {JSON.stringify(preview, null, 2)}
            </pre>
          </div>
        </div>
      ) : null}

      <section>
        <h2 className="font-[family-name:var(--font-dm-mono)] text-xs uppercase tracking-widest text-noj-dim">Inbound packages</h2>
        <ul className="mt-4 space-y-4">
          {data.shares.length ? (
            data.shares.map((s) => {
              const f = data.founders[s.founder_id];
              const pkg = data.packages[s.package_id];
              return (
                <li key={s.id} className="rounded-2xl border border-noj-line p-5">
                  <p className="text-lg font-semibold">{f?.company_name ?? "Founder"}</p>
                  <p className="mt-1 text-sm text-noj-dim">
                    {f?.industry ?? "—"} · {f?.operation_region ?? "—"} · {String(f?.current_stage ?? "").replaceAll("_", " ")}
                  </p>
                  <p className="mt-2 font-[family-name:var(--font-dm-mono)] text-xs text-noj-dim">
                    Readiness {pkg?.readiness_score ?? "—"} · Status {s.status} · Sent {new Date(s.sent_at).toLocaleDateString()}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busy !== null}
                      onClick={() => void openPreview(s.package_id)}
                      className="rounded-full border border-noj-line px-4 py-2 font-[family-name:var(--font-dm-mono)] text-sm text-noj-white hover:bg-white/5"
                    >
                      Review summary
                    </button>
                    <button
                      type="button"
                      disabled={busy !== null}
                      onClick={() => void patchShare(s.id, "interested")}
                      className="rounded-full bg-noj-white px-4 py-2 font-[family-name:var(--font-dm-mono)] text-sm font-medium text-noj-black disabled:opacity-40"
                    >
                      {busy === s.id + "interested" ? "…" : "Interested"}
                    </button>
                    <button
                      type="button"
                      disabled={busy !== null}
                      onClick={() => void patchShare(s.id, "declined")}
                      className="rounded-full border border-noj-line px-4 py-2 font-[family-name:var(--font-dm-mono)] text-sm text-noj-dim hover:text-noj-white"
                    >
                      {busy === s.id + "declined" ? "…" : "Pass"}
                    </button>
                  </div>
                </li>
              );
            })
          ) : (
            <li className="text-sm text-noj-dim">No inbound packages yet.</li>
          )}
        </ul>
      </section>

      <section>
        <h2 className="font-[family-name:var(--font-dm-mono)] text-xs uppercase tracking-widest text-noj-dim">Marketplace matches</h2>
        <ul className="mt-4 space-y-4">
          {data.matches.length ? (
            data.matches.map((m) => {
              const f = data.founders[m.founder_id];
              const pkg = m.package_id ? data.packages[m.package_id] : undefined;
              return (
                <li key={m.id} className="rounded-2xl border border-noj-line p-5">
                  <p className="text-lg font-semibold">{f?.company_name ?? "Founder"}</p>
                  <p className="mt-1 text-sm text-noj-dim">
                    Match score {m.match_score} · Pipeline status {m.status}
                    {pkg ? ` · Package readiness ${pkg.readiness_score}` : ""}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {m.package_id ? (
                      <button
                        type="button"
                        disabled={busy !== null}
                        onClick={() => void openPreview(m.package_id!)}
                        className="rounded-full border border-noj-line px-4 py-2 font-[family-name:var(--font-dm-mono)] text-sm text-noj-white hover:bg-white/5"
                      >
                        Review package
                      </button>
                    ) : null}
                    <button
                      type="button"
                      disabled={busy !== null}
                      onClick={() => void patchMatch(m.id, "interested")}
                      className="rounded-full bg-noj-white px-4 py-2 font-[family-name:var(--font-dm-mono)] text-sm font-medium text-noj-black disabled:opacity-40"
                    >
                      {busy === m.id + "interested" ? "…" : "Connect"}
                    </button>
                    <button
                      type="button"
                      disabled={busy !== null}
                      onClick={() => void patchMatch(m.id, "declined")}
                      className="rounded-full border border-noj-line px-4 py-2 font-[family-name:var(--font-dm-mono)] text-sm text-noj-dim hover:text-noj-white"
                    >
                      {busy === m.id + "declined" ? "…" : "Pass"}
                    </button>
                  </div>
                </li>
              );
            })
          ) : (
            <li className="text-sm text-noj-dim">No marketplace rows yet.</li>
          )}
        </ul>
      </section>
    </div>
  );
}
