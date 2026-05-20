"use client";

import Link from "next/link";
import { BookOpen, Check, TrendingUp, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { clsx } from "clsx";
import { HomeScrollSection } from "@/components/marketing/home-scroll-section";
import { useLanguage } from "@/lib/language-context";

const canvas = "bg-[#060608]";
const surface = "bg-[#0f0f11]";
const border = "border-hairline/80";

function AboutScoreVisual() {
  const [anim, setAnim] = useState(0);
  const started = useRef(false);
  const R = 70;
  const CIRC = 2 * Math.PI * R;
  const TARGET = 0.74;

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const reduce =
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setAnim(1);
      return;
    }
    const duration = 1600;
    const t0 = performance.now();
    function frame(now: number) {
      const t = Math.min(1, (now - t0) / duration);
      const eased = 1 - (1 - t) ** 3;
      setAnim(eased);
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }, []);

  const offset = CIRC * (1 - anim * TARGET);

  return (
    <div className="flex items-center justify-center rounded-2xl border border-hairline bg-surface-card p-8 shadow-card">
      <div className="relative aspect-square w-[min(14rem,70vw)] max-w-[220px]">
        <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90" aria-hidden>
          <circle cx="100" cy="100" r={R} fill="none" stroke="currentColor" strokeWidth="10" className="text-hairline" />
          <circle
            cx="100"
            cy="100"
            r={R}
            fill="none"
            stroke="currentColor"
            className="text-semantic-success"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={CIRC}
            strokeDashoffset={offset}
            style={{ filter: "drop-shadow(0 0 12px rgba(74, 222, 128, 0.25))" }}
          />
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-[clamp(2.5rem,10vw,3.5rem)] leading-none tracking-tight text-ink">74</span>
          <span className="mt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">NOJ Score</span>
        </div>
      </div>
    </div>
  );
}

function DocChecklistVisual() {
  const items = ["Incorporation", "Financials", "Cap table", "Tax filings", "Compliance"];
  return (
    <div className="rounded-2xl border border-hairline bg-surface-card p-6 shadow-card">
      <ul className="space-y-3">
        {items.map((label) => (
          <li key={label} className="flex items-center gap-3 text-[14px] text-ink-body">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-semantic-success/15 text-semantic-success">
              <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
            </span>
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}

function MarketplaceVisual() {
  return (
    <div className="rounded-2xl border border-hairline bg-surface-card p-6 shadow-card">
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
        <div className="w-full max-w-[140px] rounded-xl border border-hairline-strong bg-surface-strong p-4 text-center">
          <User className="mx-auto h-5 w-5 text-ink-muted" />
          <p className="mt-2 text-[12px] font-semibold text-ink">Founder</p>
          <p className="mt-1 text-[11px] text-ink-muted">Verified package</p>
        </div>
        <div className="hidden h-px w-12 bg-hairline-strong sm:block" aria-hidden />
        <div className="h-8 w-px bg-hairline-strong sm:hidden" aria-hidden />
        <div className="w-full max-w-[140px] rounded-xl border border-hairline-strong bg-surface-dark p-4 text-center text-on-dark">
          <TrendingUp className="mx-auto h-5 w-5 text-on-dark-soft" />
          <p className="mt-2 text-[12px] font-semibold">Investor</p>
          <p className="mt-1 text-[11px] text-on-dark-soft">Thesis match</p>
        </div>
      </div>
    </div>
  );
}

function FinprepStackVisual() {
  const cards = ["YC Startup School", "Sequoia Arc", "Cooley GO", "Carta Cap Table"];
  return (
    <div className="space-y-3">
      {cards.map((title, i) => (
        <div
          key={title}
          className={clsx(
            "rounded-xl border border-hairline bg-surface-card px-4 py-3 shadow-card",
            i > 0 && "ml-4 sm:ml-6"
          )}
          style={{ opacity: 1 - i * 0.12 }}
        >
          <div className="flex items-center gap-3">
            <BookOpen className="h-4 w-4 shrink-0 text-ink-muted" />
            <span className="text-[13px] font-medium text-ink-body">{title}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function CountUpStat({ value, suffix = "", label }: { value: number; suffix?: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [display, setDisplay] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || started) return;
        setStarted(true);
        io.disconnect();
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduce) {
          setDisplay(value);
          return;
        }
        const duration = 1200;
        const t0 = performance.now();
        function frame(now: number) {
          const t = Math.min(1, (now - t0) / duration);
          const eased = 1 - (1 - t) ** 3;
          setDisplay(Math.round(eased * value));
          if (t < 1) requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [value, started]);

  return (
    <div ref={ref} className="text-center">
      <p className="font-display text-[clamp(2.5rem,8vw,4rem)] leading-none tracking-tight text-ink">
        {display}
        {suffix}
      </p>
      <p className="mt-3 text-[14px] leading-relaxed text-ink-muted">{label}</p>
    </div>
  );
}

const PROBLEM_TITLE_KEYS = ["about.problem.c1.title", "about.problem.c2.title", "about.problem.c3.title"] as const;
const PROBLEM_BODY_KEYS = ["about.problem.c1.body", "about.problem.c2.body", "about.problem.c3.body"] as const;

const FEATURE_KEYS = [
  { tag: "about.feature1.tag", title: "about.feature1.title", body: "about.feature1.body", visual: "score" as const, reverse: false },
  { tag: "about.feature2.tag", title: "about.feature2.title", body: "about.feature2.body", visual: "docs" as const, reverse: true },
  { tag: "about.feature3.tag", title: "about.feature3.title", body: "about.feature3.body", visual: "market" as const, reverse: false },
  { tag: "about.feature4.tag", title: "about.feature4.title", body: "about.feature4.body", visual: "finprep" as const, reverse: true }
];

const STEP_KEYS = ["about.step1", "about.step2", "about.step3", "about.step4"] as const;
const STEP_TITLE_KEYS = ["about.step1.title", "about.step2.title", "about.step3.title", "about.step4.title"] as const;

const FOUNDER_BENEFITS = [
  "about.founder.b1",
  "about.founder.b2",
  "about.founder.b3",
  "about.founder.b4",
  "about.founder.b5",
  "about.founder.b6",
  "about.founder.b7"
] as const;

const INVESTOR_BENEFITS = [
  "about.investor.b1",
  "about.investor.b2",
  "about.investor.b3",
  "about.investor.b4",
  "about.investor.b5",
  "about.investor.b6",
  "about.investor.b7"
] as const;

const STAT_CONFIG = [
  { value: 7, suffix: "", labelKey: "about.stats.s1" },
  { value: 20, suffix: "+", labelKey: "about.stats.s2" },
  { value: 2, suffix: "", labelKey: "about.stats.s3" },
  { value: 1, suffix: "", labelKey: "about.stats.s4" }
] as const;

function FeatureVisual({ type }: { type: "score" | "docs" | "market" | "finprep" }) {
  if (type === "score") return <AboutScoreVisual />;
  if (type === "docs") return <DocChecklistVisual />;
  if (type === "market") return <MarketplaceVisual />;
  return <FinprepStackVisual />;
}

export function AboutPageContent() {
  const { t } = useLanguage();

  return (
    <main className={canvas}>
      {/* Section 1 — Hero */}
      <section className={`relative overflow-hidden border-b ${border} px-6 py-24 md:py-32`}>
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          aria-hidden
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(255,255,255,0.08) 1px, transparent 1px)",
            backgroundSize: "24px 24px"
          }}
        />
        <div className="relative mx-auto flex max-w-6xl flex-col items-center text-center">
          <HomeScrollSection>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">{t("about.hero.eyebrow")}</p>
            <h1 className="font-display mt-6 max-w-4xl text-display-mega text-ink whitespace-pre-line">{t("about.hero.title")}</h1>
            <p className="mx-auto mt-8 max-w-2xl text-[16px] leading-relaxed tracking-[0.01em] text-ink-body md:text-[17px]">
              {t("about.hero.subtitle")}
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <Link href="/auth/sign-up" className="ds-btn-primary px-6">
                {t("about.hero.ctaStart")}
              </Link>
              <Link href="/pricing" className="ds-btn-outline px-6">
                {t("about.hero.ctaPricing")}
              </Link>
            </div>
          </HomeScrollSection>
        </div>
      </section>

      {/* Section 2 — Problem */}
      <section className={`border-b ${border} px-6 py-24 ${surface}`}>
        <div className="mx-auto max-w-6xl">
          <HomeScrollSection>
            <h2 className="font-display text-center text-display-lg text-ink">{t("about.problem.title")}</h2>
          </HomeScrollSection>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {PROBLEM_TITLE_KEYS.map((titleKey, i) => (
              <HomeScrollSection key={titleKey} delayMs={i * 80} className="h-full">
                <article className="flex h-full flex-col rounded-2xl border border-hairline bg-[#0a0a0c] p-7 md:p-8">
                  <span className="font-display text-4xl tracking-tight text-ink-muted/40">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="font-display mt-4 text-xl tracking-tight text-ink">{t(PROBLEM_TITLE_KEYS[i])}</h3>
                  <p className="mt-4 flex-1 text-[15px] leading-relaxed text-ink-body">{t(PROBLEM_BODY_KEYS[i])}</p>
                </article>
              </HomeScrollSection>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3 — What we do */}
      <section className={`border-b ${border} px-6 py-24 ${canvas}`}>
        <div className="mx-auto max-w-6xl">
          <HomeScrollSection className="text-center">
            <h2 className="font-display text-display-lg text-ink">{t("about.what.title")}</h2>
            <p className="mt-4 text-[16px] text-ink-body">{t("about.what.subtitle")}</p>
          </HomeScrollSection>

          <div className="mt-16 space-y-20 md:space-y-28">
            {FEATURE_KEYS.map((feat) => (
              <HomeScrollSection key={feat.tag} delayMs={60}>
                <div
                  className={clsx(
                    "grid items-center gap-10 lg:grid-cols-2 lg:gap-16",
                    feat.reverse && "lg:[&>div:first-child]:order-2 lg:[&>div:last-child]:order-1"
                  )}
                >
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">{t(feat.tag)}</p>
                    <h3 className="font-display mt-3 text-2xl tracking-tight text-ink md:text-3xl">{t(feat.title)}</h3>
                    <p className="mt-5 text-[15px] leading-relaxed text-ink-body">{t(feat.body)}</p>
                  </div>
                  <FeatureVisual type={feat.visual} />
                </div>
              </HomeScrollSection>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4 — How it works */}
      <section className={`border-b ${border} px-6 py-24 ${canvas}`}>
        <div className="mx-auto max-w-6xl">
          <HomeScrollSection className="text-center">
            <h2 className="font-display text-display-lg text-ink">{t("about.how.title")}</h2>
            <p className="mt-4 text-[16px] text-ink-body">{t("about.how.subtitle")}</p>
          </HomeScrollSection>

          <ol className="relative mx-auto mt-14 max-w-2xl">
            {STEP_KEYS.map((_, i) => (
              <HomeScrollSection key={STEP_KEYS[i]} delayMs={i * 70}>
                <li className="relative flex gap-6 pb-12 last:pb-0">
                  {i < STEP_KEYS.length - 1 ? (
                    <span
                      className="absolute left-[1.125rem] top-10 bottom-0 w-px bg-hairline-strong"
                      aria-hidden
                    />
                  ) : null}
                  <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-hairline-strong bg-surface-strong text-[13px] font-bold text-ink">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <h3 className="font-display text-lg tracking-tight text-ink">{t(STEP_TITLE_KEYS[i])}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-ink-body">{t(STEP_KEYS[i])}</p>
                  </div>
                </li>
              </HomeScrollSection>
            ))}
          </ol>
        </div>
      </section>

      {/* Section 5 — Who we serve */}
      <section className={`border-b ${border} px-6 py-24 ${canvas}`}>
        <div className="mx-auto max-w-6xl">
          <HomeScrollSection className="text-center">
            <h2 className="font-display text-display-lg text-ink">{t("about.who.title")}</h2>
          </HomeScrollSection>

          <div className="mt-14 grid gap-8 lg:grid-cols-2">
            <HomeScrollSection delayMs={0}>
              <article className="flex h-full flex-col rounded-2xl border border-hairline bg-surface-card p-8 shadow-card">
                <User className="h-8 w-8 text-ink-muted" strokeWidth={1.5} />
                <h3 className="font-display mt-6 text-2xl tracking-tight text-ink">{t("about.founder.title")}</h3>
                <ul className="mt-6 flex-1 space-y-3">
                  {FOUNDER_BENEFITS.map((key) => (
                    <li key={key} className="flex gap-3 text-[15px] text-ink-body">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-semantic-success" strokeWidth={2.5} />
                      <span>{t(key)}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/auth/sign-up" className="ds-btn-primary mt-8 w-fit px-6">
                  {t("about.founder.cta")}
                </Link>
              </article>
            </HomeScrollSection>

            <HomeScrollSection delayMs={100}>
              <article className="flex h-full flex-col rounded-2xl border border-hairline-strong bg-surface-dark p-8 text-on-dark shadow-lift">
                <TrendingUp className="h-8 w-8 text-on-dark-soft" strokeWidth={1.5} />
                <h3 className="font-display mt-6 text-2xl tracking-tight text-on-dark">{t("about.investor.title")}</h3>
                <ul className="mt-6 flex-1 space-y-3">
                  {INVESTOR_BENEFITS.map((key) => (
                    <li key={key} className="flex gap-3 text-[15px] text-on-dark-soft">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-on-dark" strokeWidth={2.5} />
                      <span>{t(key)}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/auth/sign-up" className="mt-8 inline-flex w-fit items-center rounded-full bg-on-dark px-6 py-2.5 text-[14px] font-semibold text-surface-dark transition hover:opacity-90">
                  {t("about.investor.cta")}
                </Link>
              </article>
            </HomeScrollSection>
          </div>
        </div>
      </section>

      {/* Section 6 — Mission & Vision */}
      <section className={`border-b ${border} px-6 py-24 ${surface}`}>
        <div className="mx-auto max-w-6xl text-center">
          <HomeScrollSection>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">{t("about.mission.tag")}</p>
            <p className="font-display mx-auto mt-8 max-w-3xl text-[clamp(1.25rem,3vw,1.75rem)] leading-snug tracking-tight text-ink">
              {t("about.mission.text")}
            </p>
            <p className="mx-auto mt-8 max-w-2xl text-[16px] leading-relaxed text-ink-body">{t("about.vision.text")}</p>
          </HomeScrollSection>
        </div>
      </section>

      {/* Section 7 — Stats */}
      <section className={`border-b ${border} px-6 py-24 ${canvas}`}>
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
            {STAT_CONFIG.map((stat, i) => (
              <HomeScrollSection key={stat.labelKey} delayMs={i * 60}>
                <CountUpStat value={stat.value} suffix={stat.suffix} label={t(stat.labelKey)} />
              </HomeScrollSection>
            ))}
          </div>
        </div>
      </section>

      {/* Section 8 — Beta transparency */}
      <section className={`border-b ${border} px-6 py-24 ${canvas}`}>
        <div className="mx-auto max-w-6xl">
          <HomeScrollSection>
            <div className="rounded-2xl border border-hairline bg-surface-card py-8 pl-6 pr-8 shadow-card md:py-10 md:pl-8 md:pr-10 border-l-4 border-l-amber-500">
              <h2 className="font-display text-2xl tracking-tight text-ink">{t("about.beta.title")}</h2>
              <p className="mt-5 whitespace-pre-line text-[15px] leading-relaxed text-ink-body">{t("about.beta.body")}</p>
              <Link href="/terms" className="marketing-link mt-6 inline-block text-[14px] font-semibold text-ink">
                {t("about.beta.termsLink")}
              </Link>
            </div>
          </HomeScrollSection>
        </div>
      </section>

      {/* Section 9 — CTA */}
      <section className={`px-6 py-24 md:py-28 ${canvas}`}>
        <div className="mx-auto max-w-6xl text-center">
          <HomeScrollSection>
            <h2 className="font-display text-display-lg text-ink">{t("about.cta.title")}</h2>
            <p className="mx-auto mt-5 max-w-xl text-[16px] leading-relaxed text-ink-body">{t("about.cta.subtitle")}</p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <Link href="/auth/sign-up" className="ds-btn-primary px-8">
                {t("about.cta.start")}
              </Link>
              <Link href="/pricing" className="ds-btn-outline px-8">
                {t("about.cta.pricing")}
              </Link>
            </div>
          </HomeScrollSection>
        </div>
      </section>
    </main>
  );
}
