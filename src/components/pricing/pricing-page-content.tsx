"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { InstitutionalContactDialog } from "@/components/pricing/institutional-contact-dialog";
import { SubscribeCta } from "@/components/pricing/subscribe-cta";
import { useLanguage } from "@/lib/language-context";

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
  const { t } = useLanguage();
  return (
    <article
      className={
        featured
          ? "flex flex-col rounded-2xl border border-hairline-strong bg-surface-dark p-8 text-on-dark shadow-lift md:min-h-[480px]"
          : "flex flex-col rounded-2xl border border-hairline bg-surface-card p-8 shadow-card md:min-h-[480px]"
      }
    >
      <p className={`text-[12px] font-semibold uppercase tracking-[0.08em] ${featured ? "text-on-dark-soft" : "text-ink-muted"}`}>
        {featured ? t("pricing.recommended") : t("pricing.tierLabel")}
      </p>
      <h2 className={`font-display mt-3 text-2xl tracking-tight ${featured ? "text-on-dark" : "text-ink"}`}>{name}</h2>
      <p className={`mt-3 text-xl font-semibold ${featured ? "text-on-dark" : "text-ink-primary"}`}>{price}</p>
      <ul className={`mt-8 flex-1 space-y-3 text-[15px] leading-snug tracking-[0.01em] ${featured ? "text-on-dark-soft" : "text-ink-body"}`}>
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

export function PricingPageContent() {
  const { t } = useLanguage();

  const founderTiers = [
    {
      nameKey: "pricing.tier.freeFounder",
      priceKey: "pricing.price.0",
      featured: false,
      pointKeys: [
        "pricing.founder.free.p0",
        "pricing.founder.free.p1",
        "pricing.founder.free.p2",
        "pricing.founder.free.p3",
        "pricing.founder.free.p4",
        "pricing.founder.free.p5",
        "pricing.founder.free.p6"
      ],
      plan: null as null
    },
    {
      nameKey: "pricing.tier.verifiedFounder",
      priceKey: "pricing.price.39",
      featured: true,
      pointKeys: [
        "pricing.founder.verified.p0",
        "pricing.founder.verified.p1",
        "pricing.founder.verified.p2",
        "pricing.founder.verified.p3",
        "pricing.founder.verified.p4",
        "pricing.founder.verified.p5",
        "pricing.founder.verified.p6"
      ],
      plan: "verified_founder" as const
    }
  ];

  const investorTiers = [
    {
      nameKey: "pricing.tier.freeInvestor",
      priceKey: "pricing.price.0",
      featured: false,
      pointKeys: [
        "pricing.investor.free.p0",
        "pricing.investor.free.p1",
        "pricing.investor.free.p2",
        "pricing.investor.free.p3",
        "pricing.investor.free.p4"
      ],
      plan: null as null
    },
    {
      nameKey: "pricing.tier.investorPro",
      priceKey: "pricing.price.99",
      featured: true,
      pointKeys: [
        "pricing.investor.pro.p0",
        "pricing.investor.pro.p1",
        "pricing.investor.pro.p2",
        "pricing.investor.pro.p3",
        "pricing.investor.pro.p4",
        "pricing.investor.pro.p5",
        "pricing.investor.pro.p6",
        "pricing.investor.pro.p7",
        "pricing.investor.pro.p8"
      ],
      plan: "investor_pro" as const
    }
  ];

  const instPoints = [
    "pricing.inst.p0",
    "pricing.inst.p1",
    "pricing.inst.p2",
    "pricing.inst.p3",
    "pricing.inst.p4",
    "pricing.inst.p5",
    "pricing.inst.p6",
    "pricing.inst.p7"
  ] as const;

  return (
    <>
      <section className="border-b border-hairline px-6 py-16 md:py-20">
        <div className="mx-auto max-w-content">
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-muted">{t("pricing.page.kicker")}</p>
          <h1 className="font-display mt-4 max-w-2xl text-display-lg text-ink">{t("pricing.page.title")}</h1>
          <p className="mt-4 max-w-2xl text-[16px] leading-relaxed tracking-[0.01em] text-ink-body">{t("pricing.page.subtitle")}</p>
        </div>
      </section>

      <section className="mx-auto max-w-content px-6 py-16 md:py-20">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-2xl tracking-tight text-ink">{t("pricing.founders.title")}</h2>
            <p className="mt-2 text-sm text-ink-body">{t("pricing.founders.subtitle")}</p>
            <div className="mt-8 grid gap-6">
              {founderTiers.map((tier) => (
                <TierCard
                  key={tier.nameKey}
                  name={t(tier.nameKey)}
                  price={t(tier.priceKey)}
                  featured={tier.featured}
                  points={tier.pointKeys.map((k) => t(k))}
                >
                  {tier.plan ?
                    <SubscribeCta plan={tier.plan} label={t("pricing.subscribe39")} className="ds-btn-primary px-5 text-[14px]" />
                  : <Link href="/auth/sign-up" className="ds-btn-outline">
                      {t("nav.startFree")}
                    </Link>
                  }
                </TierCard>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-display text-2xl tracking-tight text-ink">{t("pricing.investors.title")}</h2>
            <p className="mt-2 text-sm text-ink-body">{t("pricing.investors.subtitle")}</p>
            <div className="mt-8 grid gap-6">
              {investorTiers.map((tier) => (
                <TierCard
                  key={tier.nameKey}
                  name={t(tier.nameKey)}
                  price={t(tier.priceKey)}
                  featured={tier.featured}
                  points={tier.pointKeys.map((k) => t(k))}
                >
                  {tier.plan ?
                    <SubscribeCta plan={tier.plan} label={t("pricing.subscribe99")} className="ds-btn-primary px-5 text-[14px]" />
                  : <Link href="/auth/sign-up" className="ds-btn-outline">
                      {t("nav.startFree")}
                    </Link>
                  }
                </TierCard>
              ))}
            </div>
          </div>
        </div>

        <article className="mt-14 rounded-2xl border border-hairline bg-surface-card p-8 shadow-card md:p-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div className="max-w-3xl">
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-muted">{t("pricing.inst.kicker")}</p>
              <h2 className="font-display mt-3 text-2xl tracking-tight text-ink">{t("pricing.inst.title")}</h2>
              <ul className="mt-6 grid gap-2 text-[15px] text-ink-body sm:grid-cols-2">
                {instPoints.map((pt) => (
                  <li key={pt} className="flex gap-2">
                    <span className="text-ink-muted">·</span>
                    {t(pt)}
                  </li>
                ))}
              </ul>
            </div>
            <InstitutionalContactDialog />
          </div>
        </article>

        <p className="mt-10 text-center text-[13px] tracking-[0.01em] text-ink-muted">
          {t("pricing.questions")}{" "}
          <Link href="/contact" className="font-medium text-ink-primary underline-offset-2 hover:underline">
            {t("pricing.contactUs")}
          </Link>
        </p>
      </section>
    </>
  );
}
