import { SiteHeader } from "@/components/layout/site-header";

export default function AboutPage() {
  return (
    <div className="marketing-root min-h-screen bg-canvas text-ink antialiased" style={{ colorScheme: "dark" }}>
      <SiteHeader />
      <main>
        <section className="mx-auto max-w-4xl px-6 py-16 md:py-24">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted">Company</p>
          <h1 className="font-display mt-4 text-display-lg text-ink">About NOJ Capital</h1>
          <p className="mt-8 text-[16px] leading-relaxed text-ink-body">
            NOJ Capital expands access to capital by reducing structural barriers that prevent high-potential entrepreneurs
            in Latin America from being evaluated and funded.
          </p>
          <h2 className="font-display mt-14 text-2xl text-ink">Mission & Vision</h2>
          <p className="mt-4 text-[16px] leading-relaxed text-ink-body">
            Standardize startup readiness, increase transparency, and connect credible founders with aligned investors
            through trusted infrastructure.
          </p>
        </section>
      </main>
    </div>
  );
}
