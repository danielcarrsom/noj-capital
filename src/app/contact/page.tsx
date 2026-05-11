import { SiteHeader } from "@/components/layout/site-header";

export default function ContactPage() {
  return (
    <div className="marketing-root min-h-screen bg-canvas text-ink antialiased" style={{ colorScheme: "dark" }}>
      <SiteHeader />
      <main>
        <section className="mx-auto max-w-4xl px-6 py-16 md:py-24">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted">Support</p>
          <h1 className="font-display mt-4 text-display-lg text-ink">Contact</h1>
          <p className="mt-8 text-[16px] leading-relaxed text-ink-body">
            Reach us for partnerships, investor onboarding, or founder support:{" "}
            <a href="mailto:hello@noj.capital" className="font-semibold text-ink-primary">
              hello@noj.capital
            </a>
          </p>
        </section>
      </main>
    </div>
  );
}
