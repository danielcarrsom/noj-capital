import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { HomeScrollSection } from "@/components/marketing/home-scroll-section";
import { NojScoreDial } from "@/components/marketing/noj-score-dial";

const canvasHero = "bg-[#060608]";
const borderDark = "border-hairline/80";

export default function HomePage() {
  return (
    <div className="marketing-root min-h-screen bg-canvas text-ink antialiased" style={{ colorScheme: "dark" }}>
      <SiteHeader />

      <main>
        {/* Hero */}
        <section className={`relative overflow-hidden border-b ${borderDark} px-6 py-20 md:py-28 ${canvasHero}`}>
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
            <div className="absolute -left-24 top-0 h-[min(22rem,50vw)] w-[min(22rem,50vw)] rounded-full bg-white opacity-[0.04] blur-3xl" />
            <div className="absolute bottom-[-20%] right-[-10%] h-72 w-72 rounded-full bg-white opacity-[0.035] blur-3xl" />
          </div>
          <div className="relative mx-auto max-w-content text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted md:text-[12px]">
              LATIN AMERICA&apos;S INVESTMENT READINESS STANDARD
            </p>
            <h1 className="font-display mx-auto mt-6 max-w-4xl text-display-mega text-ink">
              The platform that gets Latin American founders funded.
            </h1>
            <p className="mx-auto mt-8 max-w-2xl text-[16px] leading-relaxed tracking-[0.01em] text-ink-body md:text-[17px]">
              NOJ Capital prepares, verifies, and scores LATAM startups — then connects them directly with the investors
              who are ready to act.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <Link href="/auth/sign-up" className="ds-btn-primary px-6">
                Get your NOJ Score
              </Link>
              <Link href="#how-it-works" className="ds-btn-outline px-6">
                See how it works
              </Link>
            </div>
          </div>
        </section>

        {/* Three unfair advantages */}
        <section className={`border-b ${borderDark} px-6 py-20 md:py-24 ${canvasHero}`}>
          <div className="mx-auto max-w-content">
            <HomeScrollSection>
              <p className="text-center text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted md:text-[12px]">
                EVERYTHING YOU NEED
              </p>
              <h2 className="font-display mt-4 text-center text-display-lg text-ink">One platform. Three unfair advantages.</h2>
              <p className="mx-auto mt-5 max-w-3xl text-center text-[16px] leading-relaxed tracking-[0.01em] text-ink-body">
                From your first document to your first investor meeting — NOJ Capital gives LATAM founders the
                infrastructure, credibility, and access that used to be reserved for the few.
              </p>
            </HomeScrollSection>

            <div className="mt-14 grid gap-6 md:grid-cols-3">
              <HomeScrollSection delayMs={80} className="h-full">
                <article className="flex h-full flex-col rounded-2xl border border-hairline bg-surface-card p-7 shadow-card transition hover:border-hairline-strong hover:shadow-card-hover md:p-8">
                  <h3 className="font-display text-xl tracking-tight text-ink">FINPREP Education</h3>
                  <p className="mt-4 flex-1 text-[15px] leading-relaxed tracking-[0.01em] text-ink-body">
                    A structured digital library of videos and frameworks covering financial, legal, governance and
                    government documents — exactly what investors expect.
                  </p>
                </article>
              </HomeScrollSection>
              <HomeScrollSection delayMs={160} className="h-full">
                <article className="flex h-full flex-col rounded-2xl border border-black/10 bg-surface-dark p-7 text-on-dark shadow-lift transition hover:border-black/15 md:p-8">
                  <h3 className="font-display text-xl tracking-tight text-on-dark">The NOJ Score</h3>
                  <p className="mt-4 flex-1 text-[15px] leading-relaxed tracking-[0.01em] text-on-dark-soft">
                    Our AI verifies your documents and generates a 0–100 investment readiness score across 4 dimensions.
                    The first standardized startup rating for LATAM.
                  </p>
                </article>
              </HomeScrollSection>
              <HomeScrollSection delayMs={240} className="h-full">
                <article className="flex h-full flex-col rounded-2xl border border-hairline bg-surface-card p-7 shadow-card transition hover:border-hairline-strong hover:shadow-card-hover md:p-8">
                  <h3 className="font-display text-xl tracking-tight text-ink">Investor Marketplace</h3>
                  <p className="mt-4 flex-1 text-[15px] leading-relaxed tracking-[0.01em] text-ink-body">
                    Connect directly with matched VCs, accelerators, and angel investors. Your verified package and NOJ
                    Score do the talking.
                  </p>
                </article>
              </HomeScrollSection>
            </div>
          </div>
        </section>

        {/* NOJ Score */}
        <section className={`border-b ${borderDark} px-6 py-20 md:py-24 ${canvasHero}`}>
          <div className="mx-auto max-w-content">
            <HomeScrollSection className="text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted md:text-[12px]">THE NOJ SCORE</p>
              <h2 className="font-display mt-4 text-display-lg text-ink">Not just prepared. Rated.</h2>
              <p className="mx-auto mt-6 max-w-3xl text-[16px] leading-relaxed tracking-[0.01em] text-ink-body">
                Every founder on NOJ Capital receives a 0–100 readiness score built from verified financial data, legal
                documentation, governance structure, and market positioning. Think of it as a credit score for your
                startup — one that investors across LATAM and the US actually trust.
              </p>
            </HomeScrollSection>

            <HomeScrollSection className="mt-14 flex flex-col items-center" delayMs={100}>
              <NojScoreDial />
              <div className="mt-10 flex max-w-xl flex-wrap justify-center gap-2 sm:gap-3">
                {[
                  { label: "0–40 · Early Stage" },
                  { label: "41–74 · Developing" },
                  { label: "75–100 · Investor Ready" }
                ].map((pill) => (
                  <span
                    key={pill.label}
                    className="rounded-full border border-hairline-strong bg-surface-strong px-4 py-2 text-[12px] font-semibold tracking-wide text-ink-muted md:text-[13px]"
                  >
                    {pill.label}
                  </span>
                ))}
              </div>
              <div className="mt-10 grid w-full max-w-lg grid-cols-3 gap-4 text-center">
                {[
                  { k: "4 dimensions" },
                  { k: "100-point scale" },
                  { k: "Investor verified" }
                ].map((s) => (
                  <div key={s.k} className="rounded-xl border border-hairline bg-surface-card px-2 py-4 shadow-card">
                    <p className="text-[13px] font-semibold tracking-[0.01em] text-ink md:text-[14px]">{s.k}</p>
                  </div>
                ))}
              </div>
            </HomeScrollSection>
          </div>
        </section>

        {/* How it works — light band #f5f5f5 */}
        <section
          id="how-it-works"
          className="scroll-mt-[4.5rem] border-b border-black/10 bg-[#f5f5f5] px-6 py-20 text-on-dark md:py-24"
        >
          <div className="mx-auto max-w-content">
            <HomeScrollSection>
              <p className="text-center text-[11px] font-semibold uppercase tracking-[0.12em] text-on-dark-soft md:text-[12px]">
                HOW IT WORKS
              </p>
              <h2 className="font-display mt-4 text-center text-display-lg text-on-dark">Prepare. Score. Connect.</h2>
            </HomeScrollSection>

            <div className="mt-14 grid gap-6 md:grid-cols-3">
              <HomeScrollSection delayMs={60} className="h-full">
                <article className="flex h-full flex-col rounded-2xl border border-black/10 bg-white/90 p-7 shadow-card transition hover:border-black/15 hover:shadow-card-hover md:p-8">
                  <h3 className="font-display text-[15px] leading-snug tracking-tight text-on-dark md:text-base">
                    01 · FINPREP — Education &amp; Preparation
                  </h3>
                </article>
              </HomeScrollSection>
              <HomeScrollSection delayMs={120} className="h-full">
                <article className="flex h-full flex-col rounded-2xl border border-hairline bg-surface-card p-7 text-ink shadow-lift transition hover:border-hairline-strong md:p-8">
                  <h3 className="font-display text-[15px] leading-snug tracking-tight text-ink md:text-base">
                    02 · NOJ SCORE — Verified Readiness Rating
                  </h3>
                </article>
              </HomeScrollSection>
              <HomeScrollSection delayMs={180} className="h-full">
                <article className="flex h-full flex-col rounded-2xl border border-black/10 bg-white/90 p-7 shadow-card transition hover:border-black/15 hover:shadow-card-hover md:p-8">
                  <h3 className="font-display text-[15px] leading-snug tracking-tight text-on-dark md:text-base">
                    03 · MARKETPLACE — Investor Access
                  </h3>
                </article>
              </HomeScrollSection>
            </div>
          </div>
        </section>

        {/* Mission */}
        <section className={`border-b ${borderDark} px-6 py-20 md:py-24 ${canvasHero}`}>
          <div className="mx-auto max-w-content">
            <HomeScrollSection className="mx-auto max-w-3xl text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted md:text-[12px]">BUILT FOR LATIN AMERICA</p>
              <h2 className="font-display mt-4 text-display-lg text-ink">Capital should cross borders. Now it does.</h2>
              <p className="mt-6 text-[16px] leading-relaxed tracking-[0.01em] text-ink-body">
                NOJ Capital was built on a simple belief — that the best founders in Mexico, Colombia, Brazil and across
                Latin America deserve the same access to capital as founders anywhere in the world. The NOJ Score is how
                we make that happen.
              </p>
            </HomeScrollSection>
          </div>
        </section>

        {/* CTA */}
        <section className={`px-6 py-20 md:py-28 ${canvasHero}`}>
          <div className="mx-auto max-w-[720px] text-center">
            <HomeScrollSection>
              <h2 className="font-display text-display-lg text-ink">Your NOJ Score starts at $0.</h2>
              <p className="mt-5 text-[16px] leading-relaxed tracking-[0.01em] text-ink-body">
                Create your founder profile free. Upgrade to unlock your full score and marketplace access.
              </p>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                <Link href="/auth/sign-up" className="ds-btn-primary px-8">
                  Start free
                </Link>
                <Link href="/pricing" className="ds-btn-outline px-8">
                  View pricing
                </Link>
              </div>
            </HomeScrollSection>
          </div>
        </section>

        <footer className={`border-t ${borderDark} px-6 py-16 md:px-12 ${canvasHero}`}>
          <div className="mx-auto grid max-w-content gap-10 md:grid-cols-5">
            <div className="md:col-span-2">
              <p className="font-display text-lg text-ink">NOJ Capital</p>
              <p className="mt-3 max-w-xs text-[14px] leading-relaxed tracking-[0.01em] text-ink-body">
                Investment readiness for LATAM founders — FINPREP, the NOJ Score, and investor marketplace in one
                platform.
              </p>
            </div>
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-muted">Product</p>
              <ul className="mt-4 space-y-2 text-[14px] text-ink-body">
                <li>
                  <Link href="/finprep" className="marketing-link">
                    FINPREP
                  </Link>
                </li>
                <li>
                  <Link href="/pricing" className="marketing-link">
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link href="/portal/founder/package" className="marketing-link">
                    Founder portal
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-muted">Company</p>
              <ul className="mt-4 space-y-2 text-[14px] text-ink-body">
                <li>
                  <Link href="/about" className="marketing-link">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="marketing-link">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-muted">Account</p>
              <ul className="mt-4 space-y-2 text-[14px] text-ink-body">
                <li>
                  <Link href="/auth/sign-in" className="marketing-link">
                    Log in
                  </Link>
                </li>
                <li>
                  <Link href="/auth/sign-up" className="marketing-link">
                    Sign up
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <p className="mx-auto mt-12 max-w-content text-center text-[13px] tracking-[0.01em] text-ink-muted-soft">
            © {new Date().getFullYear()} NOJ Capital
          </p>
        </footer>
      </main>
    </div>
  );
}
