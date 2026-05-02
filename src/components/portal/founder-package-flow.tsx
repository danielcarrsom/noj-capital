"use client";

import { useState } from "react";
import Link from "next/link";
import { FounderPackageWorkspace } from "@/components/founder/founder-package-workspace";
import { UpgradePrompt } from "@/components/portal/upgrade-prompt";
import type { PlanTier } from "@/lib/types";
import { canAccessMarketplace, canAccessScoring } from "@/lib/plans";

const checklists = [
  { title: "Financial documents", items: ["P&L / cash flow", "Balance sheet", "Bank statements", "Cap table draft"] },
  { title: "Legal documents", items: ["Incorporation", "Material contracts", "IP summary", "Litigation disclosure"] },
  { title: "Government & compliance", items: ["Tax filings", "Licenses", "Regulatory correspondence"] },
  { title: "Governance", items: ["Board structure", "Minutes / resolutions", "Shareholder agreements"] }
];

export function FounderPackageFlow({ planTier }: { planTier: PlanTier }) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const scoring = canAccessScoring(planTier);
  const market = canAccessMarketplace(planTier);

  return (
    <div className="space-y-8">
      <div>
        <p className="font-[family-name:var(--font-dm-mono)] text-xs uppercase tracking-widest text-noj-dim">
          Ongoing packages
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Investment-ready package</h1>
        <p className="mt-2 max-w-2xl text-sm text-noj-dim">
          Three layers: preparation, verification, distribution. Complete each before moving forward.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {([1, 2, 3] as const).map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setStep(n)}
            className={`rounded-full px-4 py-2 font-[family-name:var(--font-dm-mono)] text-sm transition ${
              step === n ? "bg-noj-white text-noj-black" : "border border-noj-line text-noj-dim hover:border-noj-white/40"
            }`}
          >
            Step {n}
            {n === 1 ? " · Preparation" : n === 2 ? " · Verification" : " · Distribution"}
          </button>
        ))}
      </div>

      {step === 1 ? (
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-noj-line p-6">
            <h2 className="text-lg font-semibold">FINPREP + guided resources</h2>
            <p className="mt-2 text-sm text-noj-dim">
              Structured curriculum to speak the same language as institutional investors.
            </p>
            <Link
              href="/finprep"
              className="mt-4 inline-flex rounded-full border border-noj-white/30 px-4 py-2 font-[family-name:var(--font-dm-mono)] text-sm text-noj-white hover:bg-white/5"
            >
              Open FINPREP library
            </Link>
          </div>
          <div className="space-y-6">
            {checklists.map((c) => (
              <div key={c.title} className="rounded-2xl border border-noj-line p-5">
                <h3 className="font-[family-name:var(--font-dm-mono)] text-xs uppercase tracking-widest text-noj-dim">
                  {c.title}
                </h3>
                <ul className="mt-3 list-inside list-disc space-y-1 text-sm text-noj-white/90">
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
              body="Document pre-verification, NOJ readiness score, gap analysis, and standardized financial summary are part of the Investor-Ready Package ($200) or Growth plan."
            />
          ) : (
            <>
              <p className="text-sm text-noj-dim">
                Upload documents, run scoring, and resolve action items. Statuses: verified, processing, action
                required, pending.
              </p>
              <div className="rounded-2xl border border-noj-line bg-noj-black p-4">
                <FounderPackageWorkspace />
              </div>
            </>
          )}
        </div>
      ) : null}

      {step === 3 ? (
        <div className="space-y-6">
          {!market ? (
            <UpgradePrompt
              title="Curated marketplace"
              body="Matched investors, official package transcripts, and outbound sends require Investor-Ready or Growth. Free tier includes checklist + drafts only."
            />
          ) : (
            <div className="rounded-2xl border border-noj-line p-6">
              <h2 className="text-lg font-semibold">Distribution</h2>
              <p className="mt-2 text-sm text-noj-dim">
                Use the Marketplace tab to browse matches, send packages, and track responses. Recompute matches from
                your latest profile after each major update.
              </p>
              <Link
                href="/portal/founder/marketplace"
                className="mt-4 inline-flex rounded-full bg-noj-white px-5 py-2 font-[family-name:var(--font-dm-mono)] text-sm font-medium text-noj-black"
              >
                Open marketplace
              </Link>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
