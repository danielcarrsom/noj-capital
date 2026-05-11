import Link from "next/link";
import type { PlanTier, UserRole } from "@/lib/types";
import { SubscribeCta } from "@/components/pricing/subscribe-cta";

type Side = "founder" | "investor";

export function PlanUpgradeBanner({
  side,
  planTier,
  role
}: {
  side: Side;
  planTier: PlanTier | null | undefined;
  role?: UserRole | null;
}) {
  // Admin has full access — never show upgrade prompts.
  if (role === "admin") return null;

  if (side === "founder" && planTier === "free_founder") {
    return (
      <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-hairline-strong bg-surface-card p-5 shadow-card md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
            You are on Free Founder
          </p>
          <p className="mt-2 max-w-xl text-sm text-ink-body">
            Upgrade to Verified Founder ($39/mo) for NOJ document pre-verification, NOJ Score (0–100),
            investor-ready package, marketplace visibility, standardized financial summary, and investor
            matching.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/pricing" className="ds-btn-outline">
            View pricing
          </Link>
          <SubscribeCta plan="verified_founder" label="Upgrade — $39/mo" />
        </div>
      </div>
    );
  }

  if (side === "investor" && planTier === "free_investor") {
    return (
      <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-hairline-strong bg-surface-card p-5 shadow-card md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
            You are on Free Investor
          </p>
          <p className="mt-2 max-w-xl text-sm text-ink-body">
            Upgrade to Investor Pro ($99/mo) for advanced filters, AI summaries, saved pipelines,
            comparison tools, exportable reports, early access to verified founders, direct messaging,
            and readiness analytics.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/pricing" className="ds-btn-outline">
            View pricing
          </Link>
          <SubscribeCta plan="investor_pro" label="Upgrade — $99/mo" />
        </div>
      </div>
    );
  }

  return null;
}
