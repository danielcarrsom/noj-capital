"use client";

import { useCallback, useEffect, useState } from "react";
import { NojScoreGauge } from "@/components/investor/noj-score-gauge";
import { TableRowSkeleton } from "@/components/investor/portal-skeletons";
import { useLanguage } from "@/lib/language-context";

type ShareRow = {
  id: string;
  package_id: string;
  founder_id: string;
  status: string;
  sent_at: string;
  company_name?: string;
  industry?: string;
  readiness_score?: number;
};

type Props = { isPro: boolean };

export function InvestorPackagesView({ isPro }: Props) {
  const { t } = useLanguage();
  const [rows, setRows] = useState<ShareRow[]>([]);
  const [view, setView] = useState<"card" | "table">("card");
  const [loading, setLoading] = useState(true);
  const [memo, setMemo] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/investor/deal-flow");
    const json = await res.json().catch(() => ({}));
    if (res.ok) {
      const shares = (json.data?.shares ?? []) as Array<Record<string, unknown>>;
      const founders = json.data?.founders ?? {};
      const packages = json.data?.packages ?? {};
      const noj = json.data?.nojScores ?? {};
      setRows(
        shares.map((s) => {
          const f = founders[s.founder_id as string] as Record<string, unknown> | undefined;
          const pkg = packages[s.package_id as string] as Record<string, unknown> | undefined;
          const ns = noj[s.package_id as string] as { total_score?: number } | undefined;
          return {
            id: s.id as string,
            package_id: s.package_id as string,
            founder_id: s.founder_id as string,
            status: s.status as string,
            sent_at: s.sent_at as string,
            company_name: f?.company_name as string,
            industry: f?.industry as string,
            readiness_score: (ns?.total_score as number) ?? (pkg?.readiness_score as number)
          };
        })
      );
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function patchShare(id: string, status: string) {
    setBusy(id);
    await fetch(`/api/investor/shares/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
    setBusy(null);
    await load();
  }

  async function generateMemo(packageId: string) {
    if (!isPro) return;
    setBusy("memo" + packageId);
    const res = await fetch("/api/ai/investment-memo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ package_id: packageId })
    });
    const json = await res.json().catch(() => ({}));
    setBusy(null);
    if (res.ok) setMemo(json.memo);
    else setMemo(json.error ?? "Failed");
  }

  function statusBadge(status: string) {
    const colors: Record<string, string> = {
      sent: "text-sky-400",
      interested: "text-semantic-success",
      declined: "text-ink-muted"
    };
    return (
      <span className={`text-xs font-semibold uppercase ${colors[status] ?? "text-ink-muted"}`}>{status}</span>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-light text-ink">{t("portal.investor.nav.packages")}</h1>
          <p className="mt-2 text-sm text-ink-body">{t("portal.investor.packages.subtitle")}</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setView("card")}
            className={view === "card" ? "ds-btn-primary px-3 py-1.5 text-sm" : "ds-btn-outline px-3 py-1.5 text-sm"}
          >
            Cards
          </button>
          <button
            type="button"
            onClick={() => setView("table")}
            className={view === "table" ? "ds-btn-primary px-3 py-1.5 text-sm" : "ds-btn-outline px-3 py-1.5 text-sm"}
          >
            Table
          </button>
        </div>
      </header>

      {loading ? (
        <TableRowSkeleton />
      ) : rows.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[rgba(244,244,246,0.12)] p-12 text-center text-sm text-ink-muted">
          {t("portal.investor.packages.empty")}
        </p>
      ) : view === "table" ? (
        <div className="overflow-x-auto rounded-2xl border border-[rgba(244,244,246,0.08)]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[rgba(244,244,246,0.08)] text-xs uppercase text-ink-muted">
              <tr>
                <th className="p-4">Company</th>
                <th className="p-4">NOJ</th>
                <th className="p-4">Status</th>
                <th className="p-4">Sent</th>
                <th className="p-4" />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-[rgba(244,244,246,0.06)]">
                  <td className="p-4 font-medium text-ink">{r.company_name ?? "—"}</td>
                  <td className="p-4">
                    <NojScoreGauge score={r.readiness_score} size="sm" showLabel={false} />
                  </td>
                  <td className="p-4">{statusBadge(r.status)}</td>
                  <td className="p-4 text-ink-muted">{new Date(r.sent_at).toLocaleDateString()}</td>
                  <td className="p-4">
                    <button
                      type="button"
                      disabled={busy !== null}
                      onClick={() => void patchShare(r.id, "interested")}
                      className="ds-btn-outline px-2 py-1 text-xs"
                    >
                      Open
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {rows.map((r) => (
            <article
              key={r.id}
              className="rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0f0f11] p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-ink">{r.company_name ?? "Founder"}</h3>
                  <p className="text-xs text-ink-muted">{r.industry}</p>
                  <p className="mt-1 text-xs text-ink-muted">
                    {t("portal.investor.packages.sent")} {new Date(r.sent_at).toLocaleDateString()}
                  </p>
                  {statusBadge(r.status)}
                </div>
                <NojScoreGauge score={r.readiness_score} size="md" />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={() => void patchShare(r.id, "interested")}
                  className="ds-btn-primary px-3 py-1.5 text-sm"
                >
                  {t("portal.investor.packages.open")}
                </button>
                <a
                  href={`/portal/investor/messages?founder=${r.founder_id}`}
                  className="ds-btn-outline px-3 py-1.5 text-sm"
                >
                  {t("portal.investor.packages.reply")}
                </a>
                {isPro ? (
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() => void generateMemo(r.package_id)}
                    className="ds-btn-outline px-3 py-1.5 text-sm"
                  >
                    {t("portal.investor.packages.memo")}
                  </button>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}

      {memo ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="max-h-[85vh] w-full max-w-3xl overflow-auto rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0f0f11] p-6">
            <button type="button" onClick={() => setMemo(null)} className="text-sm text-ink-muted">
              Close
            </button>
            <pre className="mt-4 whitespace-pre-wrap text-sm text-ink-body">{memo}</pre>
          </div>
        </div>
      ) : null}
    </div>
  );
}
