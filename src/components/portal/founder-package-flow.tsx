"use client";

import { useState } from "react";
import Link from "next/link";
import { FounderPackageWorkspace } from "@/components/founder/founder-package-workspace";
import { UpgradePrompt } from "@/components/portal/upgrade-prompt";
import type { PlanTier } from "@/lib/types";
import { canFounderAccessMarketplace, canFounderAccessScoring } from "@/lib/plans";

const checklists = [
  { title: "Financial documents", items: ["P&L / cash flow", "Balance sheet", "Bank statements", "Cap table draft"] },
  { title: "Legal documents", items: ["Incorporation", "Material contracts", "IP summary", "Litigation disclosure"] },
  { title: "Government & compliance", items: ["Tax filings", "Licenses", "Regulatory correspondence"] },
  { title: "Governance", items: ["Board structure", "Minutes / resolutions", "Shareholder agreements"] }
];

export function FounderPackageFlow({ planTier }: { planTier: PlanTier }) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const scoring = canFounderAccessScoring(planTier);
  const market = canFounderAccessMarketplace(planTier);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">Ongoing packages</p>
        <h1 className="font-display mt-2 text-3xl font-light tracking-tight text-ink md:text-4xl">
          Investment-ready package
        </h1>
        <p className="mt-2 max-w-2xl text-sm tracking-[0.01em] text-ink-body">
          Preparation, verification, and distribution — upgrade to Verified Founder ($39/mo) for scoring, NOJ
          pre-verification, and marketplace access.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {([1, 2, 3] as const).map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setStep(n)}
            className={`rounded-full px-4 py-2 text-[14px] font-medium transition ${
              step === n
                ? "bg-ink-primary text-on-primary"
                : "border border-hairline-strong text-ink-muted hover:border-ink-primary/40 hover:text-ink-primary"
            }`}
          >
            Step {n}
            {n === 1 ? " · Preparation" : n === 2 ? " · Profile & documents" : " · Distribution"}
          </button>
        ))}
      </div>

      {step === 1 ? (
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-hairline bg-surface-card p-6 shadow-card">
            <h2 className="font-display text-xl font-light text-ink">FINPREP + guided resources</h2>
            <p className="mt-2 text-sm tracking-[0.01em] text-ink-body">
              Structured curriculum to speak the same language as institutional investors.
            </p>
            <Link href="/finprep" className="ds-btn-outline mt-4 inline-flex">
              Open FINPREP library
            </Link>
          </div>
          <div className="space-y-6">
            {checklists.map((c) => (
              <div key={c.title} className="rounded-2xl border border-hairline bg-surface-card p-5 shadow-card">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">{c.title}</h3>
                <ul className="mt-3 list-inside list-disc space-y-1 text-sm text-ink-primary">
                  {c.items.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="space-y-6">
          {!scoring ? (
            <UpgradePrompt
              title="Verification & readiness score"
              body="Verified Founder ($39/mo) adds NOJ document pre-verification, a 0–100 NOJ Score, package transitions, standardized financial summary, and distribution controls. You can still upload documents and complete your profile on Free Founder."
            />
          ) : null}
          <div className="rounded-2xl border border-hairline bg-surface-card p-4 shadow-card">
            <FounderPackageWorkspace planTier={planTier} />
          </div>
        </div>
      ) : null}

      {step === 3 ? (
        <div className="space-y-6">
          {!market ? (
            <UpgradePrompt
              title="Marketplace & investor distribution"
              body="Verified Founder ($39/mo) unlocks marketplace visibility, investor matching, outbound package sends, and match recomputation."
            />
          ) : (
            <div className="rounded-2xl border border-hairline bg-surface-card p-6 shadow-card">
              <h2 className="font-display text-xl font-light text-ink">Distribution</h2>
              <p className="mt-2 text-sm tracking-[0.01em] text-ink-body">
                Use the Marketplace tab to browse matches, send packages, and track responses. Recompute matches from
                your latest profile after each major update.
              </p>
              <Link href="/portal/founder/marketplace" className="ds-btn-primary mt-4 inline-flex px-5">
                Open marketplace
              </Link>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
