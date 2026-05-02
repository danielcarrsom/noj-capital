import Link from "next/link";

function Nav() {
  const links = [
    { href: "/finprep", label: "FINPREP" },
    { href: "/pricing", label: "Pricing" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" }
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#e7e5e4] bg-[#f5f5f5]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-6">
        <Link href="/landing-v2" className="landing-link font-display text-lg tracking-tight text-[#0c0a09]">
          NOJ Capital
        </Link>

        <nav className="hidden items-center gap-8 text-[15px] font-medium md:flex">
          {links.map((item) => (
            <Link key={item.href} href={item.href} className="landing-link text-[#292524]">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/auth/sign-in"
            className="landing-link hidden text-[15px] font-medium sm:inline text-[#292524]"
          >
            Log in
          </Link>
          <Link
            href="/auth/sign-up"
            className="inline-flex h-10 items-center rounded-full bg-[#292524] px-5 text-[15px] font-medium text-white transition hover:bg-[#0c0a09]"
          >
            Start free
          </Link>

          <details className="relative md:hidden">
            <summary className="list-none cursor-pointer rounded-full border border-[#d6d3d1] px-3 py-2 text-sm font-medium text-[#292524] [&::-webkit-details-marker]:hidden">
              Menu
            </summary>
            <div className="absolute right-0 top-12 z-50 w-48 rounded-xl border border-[#e7e5e4] bg-white p-2 shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
              {links.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="landing-link block rounded-lg px-3 py-2 text-sm text-[#292524] hover:bg-[#f0efed]"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/auth/sign-in"
                className="landing-link block rounded-lg px-3 py-2 text-sm text-[#292524] hover:bg-[#f0efed]"
              >
                Log in
              </Link>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}

function GradientOrbs() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div
        className="orb-bloom absolute -left-24 top-0 h-[min(28rem,50vw)] w-[min(28rem,50vw)] rounded-full bg-[#a7e5d3]"
        style={{ transform: "translate(10%, -10%)" }}
      />
      <div
        className="orb-bloom absolute right-[-10%] top-1/4 h-[min(24rem,45vw)] w-[min(24rem,45vw)] rounded-full bg-[#c8b8e0]"
        style={{ opacity: 0.35 }}
      />
      <div
        className="orb-bloom absolute bottom-0 left-1/3 h-[min(22rem,40vw)] w-[min(22rem,40vw)] rounded-full bg-[#f4c5a8]"
        style={{ opacity: 0.38 }}
      />
      <div className="orb-bloom absolute right-1/4 top-[60%] h-72 w-72 rounded-full bg-[#a8c8e8]" style={{ opacity: 0.32 }} />
    </div>
  );
}

export default function LandingV2Page() {
  const pillars = [
    {
      title: "FINPREP",
      subtitle: "Education",
      body: "Structured curriculum by category and level so founders speak the same language as institutional investors."
    },
    {
      title: "Founder workspace",
      subtitle: "Readiness",
      body: "Application, document checklist, pre-verification, and a readiness score aligned to how diligences actually run."
    },
    {
      title: "Aligned marketplace",
      subtitle: "Distribution",
      body: "Curated matching and secure package sharing so the right capital sees the right story — not a cold blast."
    }
  ];

  const logos = [
    "Family offices",
    "Regional funds",
    "Accelerator networks",
    "Corporate venture",
    "Angel syndicates"
  ];

  return (
    <>
      <Nav />

      <main>
        {/* Hero — hero-band + atmospheric orbs */}
        <section className="relative overflow-hidden border-b border-[#e7e5e4] px-6 py-20 md:py-24">
          <GradientOrbs />
          <div className="relative mx-auto max-w-[1200px] text-center">
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#777169]">
              Investor readiness · Mexico &amp; Latin America
            </p>
            <h1 className="font-display mx-auto mt-6 max-w-4xl text-[clamp(2rem,6vw,4rem)] font-light leading-[1.05] tracking-[-0.04em] text-[#0c0a09]">
              Bringing capital alignment into focus.
            </h1>
            <p className="mx-auto mt-8 max-w-2xl text-[16px] leading-relaxed text-[#4e4e4e] md:text-[17px]">
              NOJ Capital helps founders standardize financial, legal, governance, and business documentation — so
              conversations with investors start from clarity, not from chaos.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/auth/sign-up"
                className="inline-flex h-10 items-center rounded-full bg-[#292524] px-6 text-[15px] font-medium text-white transition hover:bg-[#0c0a09]"
              >
                Start free
              </Link>
              <Link
                href="/pricing"
                className="inline-flex h-10 items-center rounded-full border border-[#d6d3d1] bg-transparent px-6 text-[15px] font-medium text-[#0c0a09] transition hover:border-[#292524]"
              >
                View pricing
              </Link>
            </div>
            <p className="mt-12 text-[14px] text-[#777169]">
              Prefer the classic experience?{" "}
              <Link href="/" className="landing-link font-medium text-[#292524] underline-offset-4 hover:underline">
                Open the current homepage
              </Link>
            </p>
          </div>
        </section>

        {/* Trusted strip */}
        <section className="border-b border-[#e7e5e4] bg-[#fafafa] px-6 py-14">
          <div className="mx-auto max-w-[1200px]">
            <p className="text-center text-[12px] font-semibold uppercase tracking-[0.08em] text-[#777169]">
              Built for teams who care about diligence quality
            </p>
            <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 text-[15px] font-medium text-[#4e4e4e]">
              {logos.map((name) => (
                <li key={name} className="text-[#292524]/80">
                  {name}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Three pillars — feature cards 3-up */}
        <section className="px-6 py-20 md:py-24">
          <div className="mx-auto max-w-[1200px]">
            <h2 className="font-display text-center text-[clamp(1.75rem,4vw,2.25rem)] font-light tracking-[-0.02em] text-[#0c0a09]">
              One platform, three motions
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-center text-[16px] text-[#4e4e4e]">
              Learn the craft, assemble the package, meet the right counterparties — without losing the thread between
              them.
            </p>
            <div className="mt-14 grid gap-6 md:grid-cols-3">
              {pillars.map((p) => (
                <article
                  key={p.title}
                  className="rounded-2xl border border-[#e7e5e4] bg-white p-8 shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)]"
                >
                  <span className="inline-flex rounded-full bg-[#f0efed] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#292524]">
                    {p.subtitle}
                  </span>
                  <h3 className="font-display mt-5 text-xl font-light tracking-tight text-[#0c0a09]">{p.title}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-[#4e4e4e]">{p.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Split band — editorial + gradient-orb card feel */}
        <section className="border-y border-[#e7e5e4] bg-[#fafafa] px-6 py-20 md:py-24">
          <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="font-display text-[clamp(1.75rem,3.5vw,2.25rem)] font-light tracking-[-0.02em] text-[#0c0a09]">
                Create, verify, and localize your narrative — in one calm workspace.
              </h2>
              <p className="mt-6 text-[16px] leading-relaxed text-[#4e4e4e]">
                The same documents investors ask for in week three should not be invented in week three. NOJ Capital
                keeps versions, evidence, and scoring in a single thread founders can actually maintain.
              </p>
              <ul className="mt-8 space-y-3 text-[15px] text-[#292524]">
                <li className="flex gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#a7e5d3]" aria-hidden />
                  Checklist-driven uploads with reviewer states
                </li>
                <li className="flex gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#c8b8e0]" aria-hidden />
                  Readiness score tied to real diligence gaps
                </li>
                <li className="flex gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#f4c5a8]" aria-hidden />
                  Investor sharing with explicit permissions and expiry
                </li>
              </ul>
            </div>
            <div className="relative overflow-hidden rounded-3xl border border-[#e7e5e4] bg-[#fafafa] p-10 shadow-[0_4px_16px_rgba(0,0,0,0.04)]">
              <div
                className="pointer-events-none absolute -right-8 -top-8 h-48 w-48 rounded-full bg-[#e8b8c4] opacity-50 blur-3xl"
                aria-hidden
              />
              <div
                className="pointer-events-none absolute -bottom-10 left-0 h-56 w-56 rounded-full bg-[#a8c8e8] opacity-40 blur-3xl"
                aria-hidden
              />
              <blockquote className="relative font-display text-2xl font-light leading-snug tracking-tight text-[#0c0a09]">
                “We stopped improvising the data room. Conversations moved to terms, not to missing PDFs.”
              </blockquote>
              <p className="relative mt-6 text-[14px] text-[#777169]">Founder workspace · preview narrative</p>
            </div>
          </div>
        </section>

        {/* Code / API tease — ElevenLabs-style developer strip, adapted */}
        <section className="px-6 py-20 md:py-24">
          <div className="mx-auto max-w-[1200px]">
            <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
              <div>
                <h2 className="font-display text-[clamp(1.75rem,3.5vw,2.25rem)] font-light tracking-[-0.02em] text-[#0c0a09]">
                  Or wire your own workflows later.
                </h2>
                <p className="mt-4 text-[16px] leading-relaxed text-[#4e4e4e]">
                  APIs for payments, documents, and marketplace actions are designed to stay boring: predictable
                  shapes, explicit errors, and room to grow into your stack.
                </p>
              </div>
              <pre className="overflow-x-auto rounded-2xl border border-[#e7e5e4] bg-white p-6 text-left text-[13px] leading-relaxed text-[#292524] shadow-[0_4px_16px_rgba(0,0,0,0.04)]">
                <code>{`// Example: create a founder package (pseudo-route)
POST /api/founder/packages
Authorization: Bearer <session>

{ "status": "draft" }`}</code>
              </pre>
            </div>
          </div>
        </section>

        {/* CTA band */}
        <section className="border-t border-[#e7e5e4] px-6 py-20 md:py-28">
          <div className="mx-auto max-w-[720px] text-center">
            <h2 className="font-display text-[clamp(1.75rem,4vw,2.25rem)] font-light tracking-[-0.02em] text-[#0c0a09]">
              Ready when your documents are.
            </h2>
            <p className="mt-4 text-[16px] text-[#4e4e4e]">Start free, invite your team, and keep the canonical package in one place.</p>
            <div className="mt-8">
              <Link
                href="/auth/sign-up"
                className="inline-flex h-10 items-center rounded-full bg-[#292524] px-8 text-[15px] font-medium text-white transition hover:bg-[#0c0a09]"
              >
                Start free
              </Link>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-[#e7e5e4] px-6 py-16 md:px-12">
          <div className="mx-auto grid max-w-[1200px] gap-10 md:grid-cols-5">
            <div className="md:col-span-2">
              <p className="font-display text-lg font-light text-[#0c0a09]">NOJ Capital</p>
              <p className="mt-3 max-w-xs text-[14px] leading-relaxed text-[#4e4e4e]">
                Editorial preview layout — not the default app shell. Compare with the current homepage anytime.
              </p>
            </div>
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#777169]">Product</p>
              <ul className="mt-4 space-y-2 text-[14px] text-[#4e4e4e]">
                <li>
                  <Link href="/finprep" className="landing-link hover:text-[#0c0a09]">
                    FINPREP
                  </Link>
                </li>
                <li>
                  <Link href="/pricing" className="landing-link hover:text-[#0c0a09]">
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard/founder" className="landing-link hover:text-[#0c0a09]">
                    Founder dashboard
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#777169]">Company</p>
              <ul className="mt-4 space-y-2 text-[14px] text-[#4e4e4e]">
                <li>
                  <Link href="/about" className="landing-link hover:text-[#0c0a09]">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="landing-link hover:text-[#0c0a09]">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link href="/" className="landing-link hover:text-[#0c0a09]">
                    Classic home
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#777169]">Account</p>
              <ul className="mt-4 space-y-2 text-[14px] text-[#4e4e4e]">
                <li>
                  <Link href="/auth/sign-in" className="landing-link hover:text-[#0c0a09]">
                    Log in
                  </Link>
                </li>
                <li>
                  <Link href="/auth/sign-up" className="landing-link hover:text-[#0c0a09]">
                    Sign up
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <p className="mx-auto mt-12 max-w-[1200px] text-center text-[13px] text-[#a8a29e]">
            © {new Date().getFullYear()} NOJ Capital · Preview route{" "}
            <code className="rounded bg-[#f0efed] px-1.5 py-0.5 text-[12px]">/landing-v2</code>
          </p>
        </footer>
      </main>
    </>
  );
}
