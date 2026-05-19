"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { NojScoreGauge } from "@/components/investor/noj-score-gauge";
import { useLanguage } from "@/lib/language-context";

type MatchRow = {
  id: string;
  founder_id: string;
  package_id: string | null;
  match_score: number;
  status: string;
  company_name?: string;
  industry?: string;
  stage?: string;
  noj_score?: number | null;
};

export function InvestorMatchesView() {
  const { t } = useLanguage();
  const [rows, setRows] = useState<MatchRow[]>([]);
  const [callModal, setCallModal] = useState<MatchRow | null>(null);
  const [scheduledAt, setScheduledAt] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/investor/deal-flow");
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return;
    const deals = (json.data?.deals ?? []) as Array<Record<string, unknown>>;
    setRows(
      deals
        .filter((d) => d.kind === "match")
        .map((d) => {
          const f = (d.founder ?? {}) as Record<string, unknown>;
          return {
            id: d.id as string,
            founder_id: d.founderId as string,
            package_id: d.packageId as string | null,
            match_score: d.matchScore as number,
            status: d.status as string,
            company_name: f.company_name as string,
            industry: f.industry as string,
            stage: f.current_stage as string,
            noj_score: d.nojScore as number | null
          };
        })
        .sort((a, b) => b.match_score - a.match_score)
    );
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function scheduleCall() {
    if (!callModal || !scheduledAt) return;
    setBusy(true);
    await fetch("/api/investor/calls", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        founder_id: callModal.founder_id,
        match_id: callModal.id,
        scheduled_at: new Date(scheduledAt).toISOString()
      })
    });
    setBusy(false);
    setCallModal(null);
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-light text-ink">{t("portal.investor.nav.matches")}</h1>
        <p className="mt-2 text-sm text-ink-body">{t("portal.investor.matches.subtitle")}</p>
      </header>
      <div className="space-y-4">
        {rows.map((m) => (
          <article
            key={m.id}
            className="rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0f0f11] p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-3xl font-semibold text-ink-primary">{m.match_score}%</p>
                <h3 className="mt-1 text-lg font-semibold text-ink">{m.company_name ?? "Founder"}</h3>
                <p className="text-sm text-ink-muted">
                  {m.industry} · {String(m.stage ?? "").replaceAll("_", " ")}
                </p>
                <ul className="mt-3 space-y-1 text-xs text-ink-body">
                  <li>Industry alignment</li>
                  <li>Stage fit</li>
                  <li>Geography & ticket</li>
                </ul>
              </div>
              <NojScoreGauge score={m.noj_score} size="md" />
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href={`/portal/investor/messages?founder=${m.founder_id}`} className="ds-btn-primary px-3 py-1.5 text-sm">
                {t("portal.investor.matches.message")}
              </Link>
              <button type="button" onClick={() => setCallModal(m)} className="ds-btn-outline px-3 py-1.5 text-sm">
                {t("portal.investor.matches.schedule")}
              </button>
            </div>
          </article>
        ))}
      </div>
      {callModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0f0f11] p-6">
            <h3 className="font-semibold text-ink">{t("portal.investor.matches.schedule")}</h3>
            <input
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              className="mt-4 w-full rounded-lg border border-[rgba(244,244,246,0.08)] bg-[#060608] px-3 py-2 text-sm"
            />
            <div className="mt-4 flex gap-2">
              <button type="button" disabled={busy} onClick={() => void scheduleCall()} className="ds-btn-primary flex-1 py-2 text-sm">
                Confirm
              </button>
              <button type="button" onClick={() => setCallModal(null)} className="ds-btn-outline flex-1 py-2 text-sm">
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
