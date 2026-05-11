import Link from "next/link";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { InstitutionalContactDialog } from "@/components/pricing/institutional-contact-dialog";
import { SubscribeCta } from "@/components/pricing/subscribe-cta";

const founderTiers = [
  {
    name: "Free Founder",
    price: "$0",
    featured: false,
    points: [
      "Create account and basic profile",
      "Upload documents",
      "Onboarding checklist",
      "FINPREP education library",
      "No marketplace visibility",
      "No NOJ Score",
      "No investor distribution"
    ]
  },
  {
    name: "Verified Founder",
    price: "$39/mo",
    featured: true,
    points: [
      "Everything in Free Founder",
      "Document pre-verification by NOJ",
      "NOJ Score (0–100)",
      "Complete investor-ready package",
      "Marketplace visibility to investors",
      "Standardized financial summary",
      "Investor distribution and matching"
    ]
  }
];

const investorTiers = [
  {
    name: "Free Investor",
    price: "$0",
    featured: false,
    points: [
      "Create investor profile",
      "Define investment preferences",
      "Browse founder profiles (limited view)",
      "Basic deal flow (read-only)",
      "No direct founder contact"
    ]
  },
  {
    name: "Investor Pro",
    price: "$99/mo",
    featured: true,
    points: [
      "Everything in Free Investor",
      "Advanced filters and search",
      "AI founder summaries",
      "Saved deal pipelines",
      "Founder comparison tools",
      "Exportable reports",
      "Early access to verified founders",
      "Direct messaging with founders",
      "Detailed NOJ Score analytics"
    ]
  }
];

const institutionalPoints = [
  "Multi-seat access",
  "Custom sourcing mandates",
  "Private deal rooms",
  "API access",
  "CRM integrations",
  "LATAM market intelligence",
  "White-label verification",
  "Custom dashboards"
];

function TierCard({
  name,
  price,
  featured,
  points,
  children
}: {
  name: string;
  price: string;
  featured: boolean;
  points: string[];
  children?: ReactNode;
}) {
  return (
    <article
      className={
        featured
          ? "flex flex-col rounded-2xl border border-hairline-strong bg-surface-dark p-8 text-on-dark shadow-lift md:min-h-[480px]"
          : "flex flex-col rounded-2xl border border-hairline bg-surface-card p-8 shadow-card md:min-h-[480px]"
      }
    >
      <p
        className={`text-[12px] font-semibold uppercase tracking-[0.08em] ${
          featured ? "text-on-dark-soft" : "text-ink-muted"
        }`}
      >
        {featured ? "Recommended" : "Tier"}
      </p>
      <h2
        className={`font-display mt-3 text-2xl tracking-tight ${
          featured ? "text-on-dark" : "text-ink"
        }`}
      >
        {name}
      </h2>
      <p
        className={`mt-3 text-xl font-semibold ${
          featured ? "text-on-dark" : "text-ink-primary"
        }`}
      >
        {price}
      </p>
      <ul
        className={`mt-8 flex-1 space-y-3 text-[15px] leading-snug tracking-[0.01em] ${
          featured ? "text-on-dark-soft" : "text-ink-body"
        }`}
      >
        {points.map((point) => (
          <li key={point} className="flex gap-2">
            <span className={featured ? "text-on-dark" : "text-ink-muted"} aria-hidden>
              ·
            </span>
            <span>{point}</span>
          </li>
        ))}
      </ul>
      {children ? <div className="mt-8 flex flex-wrap gap-2">{children}</div> : null}
    </article>
  );
}

export default function PricingPage() {
  return (
    <div
      className="marketing-root min-h-screen bg-canvas text-ink antialiased"
      style={{ colorScheme: "dark" }}
    >
      <SiteHeader />

      <section className="border-b border-hairline px-6 py-16 md:py-20">
        <div className="mx-auto max-w-content">
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
            Pricing
          </p>
          <h1 className="font-display mt-4 max-w-2xl text-display-lg text-ink">
            Founders and investors. Two ladders.
          </h1>
          <p className="mt-4 max-w-2xl text-[16px] leading-relaxed tracking-[0.01em] text-ink-body">
            Start free on either side. Upgrade when you need verification, distribution, or
            institutional-grade investor tooling.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-content px-6 py-16 md:py-20">
        <div className="grid gap-10 lg:grid-cols-2">
          {/* Founders column */}
          <div>
            <h2 className="font-display text-2xl tracking-tight text-ink">Founders</h2>
            <p className="mt-2 text-sm text-ink-body">
              Build the package. Earn your NOJ Score. Enter the marketplace.
            </p>
            <div className="mt-8 grid gap-6">
              {founderTiers.map((t) => (
                <TierCard key={t.name} {...t}>
                  {t.featured ? (
                    <SubscribeCta
                      plan="verified_founder"
                      label="Subscribe — $39/mo"
                      className="ds-btn-primary px-5 text-[14px]"
                    />
                  ) : (
                    <Link href="/auth/sign-up" className="ds-btn-outline">
                      Start free
                    </Link>
                  )}
                </TierCard>
              ))}
            </div>
          </div>

          {/* Investors column */}
          <div>
            <h2 className="font-display text-2xl tracking-tight text-ink">Investors</h2>
            <p className="mt-2 text-sm text-ink-body">
              Source deliberately. Upgrade for depth, speed, and direct access.
            </p>
            <div className="mt-8 grid gap-6">
              {investorTiers.map((t) => (
                <TierCard key={t.name} {...t}>
                  {t.featured ? (
                    <SubscribeCta
                      plan="investor_pro"
                      label="Subscribe — $99/mo"
                      className="ds-btn-primary px-5 text-[14px]"
                    />
                  ) : (
                    <Link href="/auth/sign-up" className="ds-btn-outline">
                      Start free
                    </Link>
                  )}
                </TierCard>
              ))}
            </div>
          </div>
        </div>

        {/* Institutional */}
        <article className="mt-14 rounded-2xl border border-hairline bg-surface-card p-8 shadow-card md:p-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div className="max-w-3xl">
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                Institutional
              </p>
              <h2 className="font-display mt-3 text-2xl tracking-tight text-ink">
                Custom programs for funds and platforms
              </h2>
              <ul className="mt-6 grid gap-2 text-[15px] text-ink-body sm:grid-cols-2">
                {institutionalPoints.map((pt) => (
                  <li key={pt} className="flex gap-2">
                    <span className="text-ink-muted">·</span>
                    {pt}
                  </li>
                ))}
              </ul>
            </div>
            <InstitutionalContactDialog />
          </div>
        </article>

        <p className="mt-10 text-center text-[13px] tracking-[0.01em] text-ink-muted">
          Questions?{" "}
          <Link
            href="/contact"
            className="font-medium text-ink-primary underline-offset-2 hover:underline"
          >
            Contact us
          </Link>
        </p>
      </section>
    </div>
  );
}
