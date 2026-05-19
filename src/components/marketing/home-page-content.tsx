"use client";

import Link from "next/link";
import { HomeScrollSection } from "@/components/marketing/home-scroll-section";
import { NojScoreDial } from "@/components/marketing/noj-score-dial";
import { useLanguage } from "@/lib/language-context";

const canvasHero = "bg-[#060608]";
const borderDark = "border-hairline/80";

const SCORE_PILLS = ["home.score.pill1", "home.score.pill2", "home.score.pill3"] as const;
const SCORE_STATS = ["home.score.stat1", "home.score.stat2", "home.score.stat3"] as const;

export function HomePageContent() {
  const { t } = useLanguage();
  const year = String(new Date().getFullYear());

  return (
    <main>
        <section className={`relative overflow-hidden border-b ${borderDark} px-6 py-20 md:py-28 ${canvasHero}`}>
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
            <div className="absolute -left-24 top-0 h-[min(22rem,50vw)] w-[min(22rem,50vw)] rounded-full bg-white opacity-[0.04] blur-3xl" />
            <div className="absolute bottom-[-20%] right-[-10%] h-72 w-72 rounded-full bg-white opacity-[0.035] blur-3xl" />
          </div>
          <div className="relative mx-auto max-w-content text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted md:text-[12px]">{t("home.hero.kicker")}</p>
            <h1 className="font-display mx-auto mt-6 max-w-4xl text-display-mega text-ink">{t("home.hero.title")}</h1>
            <p className="mx-auto mt-8 max-w-2xl text-[16px] leading-relaxed tracking-[0.01em] text-ink-body md:text-[17px]">
              {t("home.hero.subtitle")}
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <Link href="/auth/sign-up" className="ds-btn-primary px-6">
                {t("home.hero.ctaScore")}
              </Link>
              <Link href="#how-it-works" className="ds-btn-outline px-6">
                {t("home.hero.ctaHow")}
              </Link>
            </div>
          </div>
        </section>

        <section className={`border-b ${borderDark} px-6 py-20 md:py-24 ${canvasHero}`}>
          <div className="mx-auto max-w-content">
            <HomeScrollSection>
              <p className="text-center text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted md:text-[12px]">
                {t("home.section2.kicker")}
              </p>
              <h2 className="font-display mt-4 text-center text-display-lg text-ink">{t("home.section2.title")}</h2>
              <p className="mx-auto mt-5 max-w-3xl text-center text-[16px] leading-relaxed tracking-[0.01em] text-ink-body">
                {t("home.section2.subtitle")}
              </p>
            </HomeScrollSection>

            <div className="mt-14 grid gap-6 md:grid-cols-3">
              <HomeScrollSection delayMs={80} className="h-full">
                <article className="flex h-full flex-col rounded-2xl border border-hairline bg-surface-card p-7 shadow-card transition hover:border-hairline-strong hover:shadow-card-hover md:p-8">
                  <h3 className="font-display text-xl tracking-tight text-ink">{t("home.card.finprep.title")}</h3>
                  <p className="mt-4 flex-1 text-[15px] leading-relaxed tracking-[0.01em] text-ink-body">{t("home.card.finprep.body")}</p>
                </article>
              </HomeScrollSection>
              <HomeScrollSection delayMs={160} className="h-full">
                <article className="flex h-full flex-col rounded-2xl border border-black/10 bg-surface-dark p-7 text-on-dark shadow-lift transition hover:border-black/15 md:p-8">
                  <h3 className="font-display text-xl tracking-tight text-on-dark">{t("home.card.score.title")}</h3>
                  <p className="mt-4 flex-1 text-[15px] leading-relaxed tracking-[0.01em] text-on-dark-soft">{t("home.card.score.body")}</p>
                </article>
              </HomeScrollSection>
              <HomeScrollSection delayMs={240} className="h-full">
                <article className="flex h-full flex-col rounded-2xl border border-hairline bg-surface-card p-7 shadow-card transition hover:border-hairline-strong hover:shadow-card-hover md:p-8">
                  <h3 className="font-display text-xl tracking-tight text-ink">{t("home.card.marketplace.title")}</h3>
                  <p className="mt-4 flex-1 text-[15px] leading-relaxed tracking-[0.01em] text-ink-body">{t("home.card.marketplace.body")}</p>
                </article>
              </HomeScrollSection>
            </div>
          </div>
        </section>

        <section className={`border-b ${borderDark} px-6 py-20 md:py-24 ${canvasHero}`}>
          <div className="mx-auto max-w-content">
            <HomeScrollSection className="text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted md:text-[12px]">{t("home.score.kicker")}</p>
              <h2 className="font-display mt-4 text-display-lg text-ink">{t("home.score.title")}</h2>
              <p className="mx-auto mt-6 max-w-3xl text-[16px] leading-relaxed tracking-[0.01em] text-ink-body">{t("home.score.subtitle")}</p>
            </HomeScrollSection>

            <HomeScrollSection className="mt-14 flex flex-col items-center" delayMs={100}>
              <NojScoreDial />
              <div className="mt-10 flex max-w-xl flex-wrap justify-center gap-2 sm:gap-3">
                {SCORE_PILLS.map((key) => (
                  <span
                    key={key}
                    className="rounded-full border border-hairline-strong bg-surface-strong px-4 py-2 text-[12px] font-semibold tracking-wide text-ink-muted md:text-[13px]"
                  >
                    {t(key)}
                  </span>
                ))}
              </div>
              <div className="mt-10 grid w-full max-w-lg grid-cols-3 gap-4 text-center">
                {SCORE_STATS.map((key) => (
                  <div key={key} className="rounded-xl border border-hairline bg-surface-card px-2 py-4 shadow-card">
                    <p className="text-[13px] font-semibold tracking-[0.01em] text-ink md:text-[14px]">{t(key)}</p>
                  </div>
                ))}
              </div>
            </HomeScrollSection>
          </div>
        </section>

        <section
          id="how-it-works"
          className="scroll-mt-[4.5rem] border-b border-black/10 bg-[#f5f5f5] px-6 py-20 text-on-dark md:py-24"
        >
          <div className="mx-auto max-w-content">
            <HomeScrollSection>
              <p className="text-center text-[11px] font-semibold uppercase tracking-[0.12em] text-on-dark-soft md:text-[12px]">
                {t("home.how.kicker")}
              </p>
              <h2 className="font-display mt-4 text-center text-display-lg text-on-dark">{t("home.how.title")}</h2>
            </HomeScrollSection>

            <div className="mt-14 grid gap-6 md:grid-cols-3">
              <HomeScrollSection delayMs={60} className="h-full">
                <article className="flex h-full flex-col rounded-2xl border border-black/10 bg-white/90 p-7 shadow-card transition hover:border-black/15 hover:shadow-card-hover md:p-8">
                  <h3 className="font-display text-[15px] leading-snug tracking-tight text-on-dark md:text-base">{t("home.how.step1")}</h3>
                </article>
              </HomeScrollSection>
              <HomeScrollSection delayMs={120} className="h-full">
                <article className="flex h-full flex-col rounded-2xl border border-hairline bg-surface-card p-7 text-ink shadow-lift transition hover:border-hairline-strong md:p-8">
                  <h3 className="font-display text-[15px] leading-snug tracking-tight text-ink md:text-base">{t("home.how.step2")}</h3>
                </article>
              </HomeScrollSection>
              <HomeScrollSection delayMs={180} className="h-full">
                <article className="flex h-full flex-col rounded-2xl border border-black/10 bg-white/90 p-7 shadow-card transition hover:border-black/15 hover:shadow-card-hover md:p-8">
                  <h3 className="font-display text-[15px] leading-snug tracking-tight text-on-dark md:text-base">{t("home.how.step3")}</h3>
                </article>
              </HomeScrollSection>
            </div>
          </div>
        </section>

        <section className={`border-b ${borderDark} px-6 py-20 md:py-24 ${canvasHero}`}>
          <div className="mx-auto max-w-content">
            <HomeScrollSection className="mx-auto max-w-3xl text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted md:text-[12px]">{t("home.mission.kicker")}</p>
              <h2 className="font-display mt-4 text-display-lg text-ink">{t("home.mission.title")}</h2>
              <p className="mt-6 text-[16px] leading-relaxed tracking-[0.01em] text-ink-body">{t("home.mission.body")}</p>
            </HomeScrollSection>
          </div>
        </section>

        <section className={`px-6 py-20 md:py-28 ${canvasHero}`}>
          <div className="mx-auto max-w-[720px] text-center">
            <HomeScrollSection>
              <h2 className="font-display text-display-lg text-ink">{t("home.cta.title")}</h2>
              <p className="mt-5 text-[16px] leading-relaxed tracking-[0.01em] text-ink-body">{t("home.cta.subtitle")}</p>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                <Link href="/auth/sign-up" className="ds-btn-primary px-8">
                  {t("home.cta.start")}
                </Link>
                <Link href="/pricing" className="ds-btn-outline px-8">
                  {t("home.cta.pricing")}
                </Link>
              </div>
            </HomeScrollSection>
          </div>
        </section>

        <footer className={`border-t ${borderDark} px-6 py-16 md:px-12 ${canvasHero}`}>
          <div className="mx-auto grid max-w-content gap-10 md:grid-cols-5">
            <div className="md:col-span-2">
              <p className="font-display text-lg text-ink">NOJ Capital</p>
              <p className="mt-3 max-w-xs text-[14px] leading-relaxed tracking-[0.01em] text-ink-body">{t("home.footer.tagline")}</p>
            </div>
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-muted">{t("home.footer.product")}</p>
              <ul className="mt-4 space-y-2 text-[14px] text-ink-body">
                <li>
                  <Link href="/finprep" className="marketing-link">
                    {t("nav.finprep")}
                  </Link>
                </li>
                <li>
                  <Link href="/pricing" className="marketing-link">
                    {t("nav.pricing")}
                  </Link>
                </li>
                <li>
                  <Link href="/portal/founder/package" className="marketing-link">
                    {t("home.footer.founderPortal")}
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-muted">{t("home.footer.company")}</p>
              <ul className="mt-4 space-y-2 text-[14px] text-ink-body">
                <li>
                  <Link href="/about" className="marketing-link">
                    {t("nav.about")}
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="marketing-link">
                    {t("nav.contact")}
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-muted">{t("home.footer.account")}</p>
              <ul className="mt-4 space-y-2 text-[14px] text-ink-body">
                <li>
                  <Link href="/auth/sign-in" className="marketing-link">
                    {t("nav.login")}
                  </Link>
                </li>
                <li>
                  <Link href="/auth/sign-up" className="marketing-link">
                    {t("home.footer.signup")}
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <p className="mx-auto mt-12 max-w-content text-center text-[13px] tracking-[0.01em] text-ink-muted-soft">
            {t("home.footer.copyright", { year })}
          </p>
        </footer>
    </main>
  );
}
