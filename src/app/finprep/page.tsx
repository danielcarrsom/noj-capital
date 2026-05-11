import { SiteHeader } from "@/components/layout/site-header";
import { Card } from "@/components/ui/card";

const categories = [
  "Financial documents",
  "Legal documents",
  "Government documents",
  "Governance documents",
  "Investor materials",
  "Startup documentation"
];

export default function FinprepPage() {
  return (
    <div className="marketing-root min-h-screen bg-canvas text-ink antialiased" style={{ colorScheme: "dark" }}>
      <SiteHeader />
      <main>
        <section className="mx-auto max-w-content px-6 py-16 md:py-20">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted">Curriculum</p>
          <h1 className="font-display mt-4 text-display-lg text-ink">FINPREP Library</h1>
          <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-ink-body">
            Practical guides and videos to prepare investor-grade documentation.
          </p>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {categories.map((category) => (
              <Card key={category} title={category}>
                <p className="text-[14px] leading-relaxed text-ink-muted">
                  Dynamic content is served from <code className="rounded bg-surface-strong px-1.5 py-0.5 text-[13px] text-ink-body">/api/finprep/resources</code>.
                </p>
              </Card>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
